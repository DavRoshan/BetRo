import Foundation
import MediaPlayer
import AVFoundation

@objc(AppleMusicScannerModule)
class AppleMusicScannerModule: NSObject {

    @objc
    static func requiresMainQueueSetup() -> Bool {
        return false
    }

    @objc
    func scanLocalMusic(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
        let status = MPMediaLibrary.authorizationStatus()
        guard status == .authorized else {
            reject("PERMISSION_DENIED", "Media Library access not authorized", nil)
            return
        }

        DispatchQueue.global(qos: .userInitiated).async {
            var songsArray: [[String: Any]] = []

            let query = MPMediaQuery.songs()
            // Filter to only songs stored locally on the device (not pure iCloud stream items)
            let predicate = MPMediaPropertyPredicate(value: false, forProperty: MPMediaItemPropertyIsCloudItem)
            query.addFilterPredicate(predicate)

            let items = query.items ?? []

            for item in items {
                guard let assetURL = item.assetURL else {
                    continue // DRM-protected Apple Music streaming files without local assetURL are skipped
                }

                let id = String(item.persistentID)
                let title = item.title ?? "Unknown Title"
                let artist = item.artist ?? "Unknown Artist"
                let albumTitle = item.albumTitle ?? "Unknown Album"
                let duration = item.playbackDuration // in seconds
                let year = item.value(forProperty: "year") as? Int ?? 0
                let trackNumber = item.albumTrackNumber

                var artworkPath = ""
                if let artwork = item.artwork {
                    let image = artwork.image(at: CGSize(width: 300, height: 300))
                    if let data = image?.jpegData(compressionQuality: 0.8) {
                        let cacheDir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
                        let artFile = cacheDir.appendingPathComponent("art_\(id).jpg")
                        try? data.write(to: artFile)
                        artworkPath = artFile.absoluteString
                    }
                }

                let songMap: [String: Any] = [
                    "id": id,
                    "title": title,
                    "artist": artist,
                    "artistId": String(item.albumArtistPersistentID),
                    "album": albumTitle,
                    "albumId": String(item.albumPersistentID),
                    "duration": duration,
                    "durationMs": duration * 1000.0,
                    "uri": assetURL.absoluteString,
                    "filePath": assetURL.path,
                    "artworkUri": artworkPath,
                    "folderPath": "Apple Music",
                    "folderName": "Device Music",
                    "size": 0,
                    "dateAdded": Date().timeIntervalSince1970 * 1000,
                    "year": year,
                    "trackNumber": trackNumber,
                    "mimeType": "audio/m4a"
                ]

                songsArray.append(songMap)
            }

            resolve(songsArray)
        }
    }

    @objc
    func scanSandboxFiles(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
        DispatchQueue.global(qos: .userInitiated).async {
            var songsArray: [[String: Any]] = []
            let documentsUrl = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            let musicDir = documentsUrl.appendingPathComponent("ImportedMusic")

            if !FileManager.default.fileExists(atPath: musicDir.path) {
                try? FileManager.default.createDirectory(at: musicDir, withIntermediateDirectories: true, attributes: nil)
            }

            do {
                let fileUrls = try FileManager.default.contentsOfDirectory(at: musicDir, includingPropertiesForKeys: [.fileSizeKey, .creationDateKey], options: .skipsHiddenFiles)
                let supportedExtensions = ["mp3", "m4a", "wav", "flac", "aac", "ogg"]

                for fileUrl in fileUrls {
                    if supportedExtensions.contains(fileUrl.pathExtension.lowercased()) {
                        let asset = AVURLAsset(url: fileUrl)
                        let duration = CMTimeGetSeconds(asset.duration)
                        let attributes = try? FileManager.default.attributesOfItem(atPath: fileUrl.path)
                        let size = (attributes?[.size] as? NSNumber)?.int64Value ?? 0
                        let date = (attributes?[.creationDate] as? Date)?.timeIntervalSince1970 ?? Date().timeIntervalSince1970

                        var title = fileUrl.deletingPathExtension().lastPathComponent
                        var artist = "Unknown Artist"
                        var album = "Imported"
                        var artworkPath = ""

                        for item in asset.commonMetadata {
                            if item.commonKey?.rawValue == "title", let str = item.stringValue {
                                title = str
                            } else if item.commonKey?.rawValue == "artist", let str = item.stringValue {
                                artist = str
                            } else if item.commonKey?.rawValue == "albumName", let str = item.stringValue {
                                album = str
                            } else if item.commonKey?.rawValue == "artwork", let data = item.dataValue {
                                let cacheDir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
                                let artFile = cacheDir.appendingPathComponent("art_\(fileUrl.lastPathComponent).jpg")
                                try? data.write(to: artFile)
                                artworkPath = artFile.absoluteString
                            }
                        }

                        let songMap: [String: Any] = [
                            "id": fileUrl.lastPathComponent,
                            "title": title,
                            "artist": artist,
                            "artistId": "imported_artist",
                            "album": album,
                            "albumId": "imported_album",
                            "duration": duration.isNaN ? 0 : duration,
                            "durationMs": duration.isNaN ? 0 : duration * 1000.0,
                            "uri": fileUrl.absoluteString,
                            "filePath": fileUrl.path,
                            "artworkUri": artworkPath,
                            "folderPath": musicDir.path,
                            "folderName": "Imported Music",
                            "size": size,
                            "dateAdded": date * 1000,
                            "year": 0,
                            "trackNumber": 0,
                            "mimeType": "audio/\(fileUrl.pathExtension)"
                        ]

                        songsArray.append(songMap)
                    }
                }
                resolve(songsArray)
            } catch {
                reject("SANDBOX_SCAN_ERROR", error.localizedDescription, error)
            }
        }
    }
}

