import AVFoundation
import CoreGraphics
import CoreImage
import Foundation
import ImageIO

guard CommandLine.arguments.count >= 5 else {
    fputs("Usage: mux-mp4 <frames_dir> <audio.wav|-> <output.mp4> <fps>\n", stderr)
    exit(1)
}

let framesDir = URL(fileURLWithPath: CommandLine.arguments[1])
let audioPath = CommandLine.arguments[2]
let outputURL = URL(fileURLWithPath: CommandLine.arguments[3])
let fps = Int32(CommandLine.arguments[4]) ?? 24

let fm = FileManager.default
if fm.fileExists(atPath: outputURL.path) {
    try fm.removeItem(at: outputURL)
}

let frameFiles = try fm.contentsOfDirectory(at: framesDir, includingPropertiesForKeys: nil)
    .filter { $0.pathExtension.lowercased() == "jpg" || $0.pathExtension.lowercased() == "png" }
    .sorted { $0.lastPathComponent < $1.lastPathComponent }

guard let firstURL = frameFiles.first,
      let firstSource = CGImageSourceCreateWithURL(firstURL as CFURL, nil),
      let firstImg = CGImageSourceCreateImageAtIndex(firstSource, 0, nil) else {
    fputs("No valid image frames found in \(framesDir.path)\n", stderr)
    exit(1)
}

let width = firstImg.width
let height = firstImg.height
print("Encoding \(frameFiles.count) frames (\(width)x\(height) @ \(fps)fps) -> \(outputURL.path)")

let writer = try AVAssetWriter(outputURL: outputURL, fileType: .mp4)

let videoSettings: [String: Any] = [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 3_600_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
        AVVideoMaxKeyFrameIntervalKey: Int(fps * 2),
    ],
]
let videoInput = AVAssetWriterInput(mediaType: .video, outputSettings: videoSettings)
videoInput.expectsMediaDataInRealTime = false

let pixelAttrs: [String: Any] = [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
]
let adaptor = AVAssetWriterInputPixelBufferAdaptor(
    assetWriterInput: videoInput,
    sourcePixelBufferAttributes: pixelAttrs
)
writer.add(videoInput)

// Audio reader + AAC writer input
var audioReader: AVAssetReader?
var audioReaderOutput: AVAssetReaderTrackOutput? = nil
var audioWriterInput: AVAssetWriterInput? = nil

if audioPath != "-" {
    let asset = AVURLAsset(url: URL(fileURLWithPath: audioPath))
    guard let track = asset.tracks(withMediaType: .audio).first else {
        fputs("Missing input audio track\n", stderr)
        exit(1)
    }
    let reader = try AVAssetReader(asset: asset)
    audioReader = reader
    let readerSettings: [String: Any] = [
        AVFormatIDKey: kAudioFormatLinearPCM,
        AVLinearPCMBitDepthKey: 16,
        AVLinearPCMIsBigEndianKey: false,
        AVLinearPCMIsFloatKey: false,
        AVLinearPCMIsNonInterleaved: false,
    ]
    let out = AVAssetReaderTrackOutput(track: track, outputSettings: readerSettings)
    reader.add(out)
    audioReaderOutput = out

    let aacSettings: [String: Any] = [
        AVFormatIDKey: kAudioFormatMPEG4AAC,
        AVNumberOfChannelsKey: 2,
        AVSampleRateKey: 44100,
        AVEncoderBitRateKey: 128_000,
    ]
    let aInput = AVAssetWriterInput(mediaType: .audio, outputSettings: aacSettings)
    aInput.expectsMediaDataInRealTime = false
    writer.add(aInput)
    audioWriterInput = aInput
}

writer.startWriting()
writer.startSession(atSourceTime: .zero)
audioReader?.startReading()

let colorSpace = CGColorSpaceCreateDeviceRGB()

func pixelBufferFromImage(_ image: CGImage, pool: CVPixelBufferPool?) -> CVPixelBuffer? {
    var pb: CVPixelBuffer?
    let status: CVReturn
    if let pool = pool {
        status = CVPixelBufferPoolCreatePixelBuffer(nil, pool, &pb)
    } else {
        status = CVPixelBufferCreate(nil, width, height, kCVPixelFormatType_32ARGB, pixelAttrs as CFDictionary, &pb)
    }
    guard status == kCVReturnSuccess, let buffer = pb else { return nil }
    CVPixelBufferLockBaseAddress(buffer, [])
    defer { CVPixelBufferUnlockBaseAddress(buffer, []) }
    guard let ctx = CGContext(
        data: CVPixelBufferGetBaseAddress(buffer),
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: CVPixelBufferGetBytesPerRow(buffer),
        space: colorSpace,
        bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue
    ) else { return nil }
    ctx.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
    return buffer
}

let group = DispatchGroup()

// Write video frames
group.enter()
let videoQueue = DispatchQueue(label: "video.encode.queue")
var frameIdx = 0
videoInput.requestMediaDataWhenReady(on: videoQueue) {
    while videoInput.isReadyForMoreMediaData {
        if frameIdx >= frameFiles.count {
            videoInput.markAsFinished()
            group.leave()
            return
        }
        autoreleasepool {
            let url = frameFiles[frameIdx]
            if let src = CGImageSourceCreateWithURL(url as CFURL, nil),
               let img = CGImageSourceCreateImageAtIndex(src, 0, nil),
               let pb = pixelBufferFromImage(img, pool: adaptor.pixelBufferPool) {
                let pts = CMTime(value: CMTimeValue(frameIdx), timescale: fps)
                adaptor.append(pb, withPresentationTime: pts)
            }
            if frameIdx % 300 == 0 {
                print("  Video frame \(frameIdx)/\(frameFiles.count)")
            }
            frameIdx += 1
        }
    }
}

// Write audio samples
if let aOut = audioReaderOutput, let aIn = audioWriterInput {
    group.enter()
    let audioQueue = DispatchQueue(label: "audio.encode.queue")
    aIn.requestMediaDataWhenReady(on: audioQueue) {
        while aIn.isReadyForMoreMediaData {
            if let sample = aOut.copyNextSampleBuffer() {
                aIn.append(sample)
            } else {
                aIn.markAsFinished()
                group.leave()
                return
            }
        }
    }
}

group.wait()

let finishSem = DispatchSemaphore(value: 0)
writer.finishWriting {
    finishSem.signal()
}
finishSem.wait()

if writer.status == .completed {
    print("SUCCESS: \(outputURL.path)")
} else {
    fputs("ERROR: \(writer.error?.localizedDescription ?? "Unknown AVAssetWriter error")\n", stderr)
    exit(1)
}
