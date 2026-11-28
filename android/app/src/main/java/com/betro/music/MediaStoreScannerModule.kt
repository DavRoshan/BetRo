package com.betro.music

import android.content.ContentUris
import android.content.Context
import android.database.Cursor
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

class MediaStoreScannerModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val coroutineScope = CoroutineScope(Dispatchers.IO)

    override fun getName(): String = "MediaStoreScanner"

    @ReactMethod
    fun scanDeviceAudio(options: ReadableMap?, promise: Promise) {
        coroutineScope.launch {
            try {
                val minDuration = if (options?.hasKey("minDurationMs") == true) {
                    options.getInt("minDurationMs")
                } else {
                    30000 // 30 seconds default threshold
                }

                val excludedPaths = mutableListOf<String>()
                if (options?.hasKey("excludedFolders") == true) {
                    val arr = options.getArray("excludedFolders")
                    if (arr != null) {
                        for (i in 0 until arr.size()) {
                            arr.getString(i)?.let { excludedPaths.add(it.lowercase()) }
                        }
                    }
                }

                val songsArray = Arguments.createArray()
                val projection = arrayOf(
                    MediaStore.Audio.Media._ID,
                    MediaStore.Audio.Media.TITLE,
                    MediaStore.Audio.Media.ARTIST,
                    MediaStore.Audio.Media.ARTIST_ID,
                    MediaStore.Audio.Media.ALBUM,
                    MediaStore.Audio.Media.ALBUM_ID,
                    MediaStore.Audio.Media.DURATION,
                    MediaStore.Audio.Media.DATA,
                    MediaStore.Audio.Media.SIZE,
                    MediaStore.Audio.Media.DATE_ADDED,
                    MediaStore.Audio.Media.YEAR,
                    MediaStore.Audio.Media.TRACK,
                    MediaStore.Audio.Media.MIME_TYPE
                )

                // Only music files, excluding alarms, ringtones, notifications
                var selection = "${MediaStore.Audio.Media.IS_MUSIC} != 0 AND ${MediaStore.Audio.Media.DURATION} >= ?"
                val selectionArgs = mutableListOf(minDuration.toString())

                val sortOrder = "${MediaStore.Audio.Media.TITLE} ASC"
                val uri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI

                val cursor: Cursor? = reactContext.contentResolver.query(
                    uri,
                    projection,
                    selection,
                    selectionArgs.toTypedArray(),
                    sortOrder
                )

                cursor?.use { c ->
                    val idCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media._ID)
                    val titleCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.TITLE)
                    val artistCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.ARTIST)
                    val artistIdCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.ARTIST_ID)
                    val albumCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM)
                    val albumIdCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM_ID)
                    val durationCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.DURATION)
                    val dataCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.DATA)
                    val sizeCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.SIZE)
                    val dateAddedCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.DATE_ADDED)
                    val yearCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.YEAR)
                    val trackCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.TRACK)
                    val mimeCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.MIME_TYPE)

                    while (c.moveToNext()) {
                        val filePath = c.getString(dataCol) ?: continue

                        // Verify file exists on device/SD card safely across Android scoped storage versions
                        val file = File(filePath)
                        val exists = try {
                            file.exists()
                        } catch (_: SecurityException) {
                            false
                        }
                        if (!exists) {
                            continue
                        }

                        // Check exclusions
                        val lowerPath = filePath.lowercase()
                        val isExcluded = excludedPaths.any { lowerPath.contains(it) }
                        if (isExcluded) {
                            continue
                        }

                        // Avoid common junk audio paths
                        if (lowerPath.contains("/whatsapp/media/whatsapp voice notes") ||
                            lowerPath.contains("/whatsapp/media/whatsapp audio/sent") ||
                            lowerPath.contains("/notifications/") ||
                            lowerPath.contains("/ringtones/") ||
                            lowerPath.contains("/alarms/") ||
                            lowerPath.contains("/call_recordings/")
                        ) {
                            continue
                        }

                        val id = c.getLong(idCol)
                        val title = c.getString(titleCol) ?: file.nameWithoutExtension
                        val artist = c.getString(artistCol) ?: "<unknown>"
                        val artistId = c.getLong(artistIdCol)
                        val album = c.getString(albumCol) ?: "<unknown>"
                        val albumId = c.getLong(albumIdCol)
                        val duration = c.getLong(durationCol)
                        val size = c.getLong(sizeCol)
                        val dateAdded = c.getLong(dateAddedCol)
                        val year = c.getInt(yearCol)
                        val track = c.getInt(trackCol)
                        val mimeType = c.getString(mimeCol) ?: "audio/mpeg"

                        // Folder hierarchy
                        val folderPath = file.parent ?: ""
                        val folderName = file.parentFile?.name ?: "Unknown Folder"

                        // Album Artwork Uri
                        val artworkUri = ContentUris.withAppendedId(
                            Uri.parse("content://media/external/audio/albumart"),
                            albumId
                        ).toString()

                        val contentUri = ContentUris.withAppendedId(
                            MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                            id
                        ).toString()

                        val songMap = Arguments.createMap().apply {
                            putString("id", id.toString())
                            putString("title", title)
                            putString("artist", if (artist == "<unknown>") "Unknown Artist" else artist)
                            putString("artistId", artistId.toString())
                            putString("album", if (album == "<unknown>") "Unknown Album" else album)
                            putString("albumId", albumId.toString())
                            putDouble("duration", duration.toDouble() / 1000.0) // duration in seconds
                            putDouble("durationMs", duration.toDouble())
                            putString("uri", contentUri)
                            putString("filePath", filePath)
                            putString("artworkUri", artworkUri)
                            putString("folderPath", folderPath)
                            putString("folderName", folderName)
                            putDouble("size", size.toDouble())
                            putDouble("dateAdded", (dateAdded * 1000).toDouble())
                            putInt("year", year)
                            putInt("trackNumber", track)
                            putString("mimeType", mimeType)
                        }

                        songsArray.pushMap(songMap)
                    }
                }

                withContext(Dispatchers.Main) {
                    promise.resolve(songsArray)
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    promise.reject("SCAN_ERROR", e.localizedMessage, e)
                }
            }
        }
    }

    @ReactMethod
    fun getFoldersList(promise: Promise) {
        coroutineScope.launch {
            try {
                val foldersMap = mutableMapOf<String, Pair<String, Int>>() // folderPath -> (folderName, songCount)
                val projection = arrayOf(MediaStore.Audio.Media.DATA)
                val selection = "${MediaStore.Audio.Media.IS_MUSIC} != 0"

                val cursor = reactContext.contentResolver.query(
                    MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                    projection,
                    selection,
                    null,
                    null
                )

                cursor?.use { c ->
                    val dataCol = c.getColumnIndexOrThrow(MediaStore.Audio.Media.DATA)
                    while (c.moveToNext()) {
                        val path = c.getString(dataCol) ?: continue
                        val file = File(path)
                        val parentFile = file.parentFile
                        if (parentFile != null && parentFile.exists()) {
                            val folderPath = parentFile.absolutePath
                            val folderName = parentFile.name
                            val currentCount = foldersMap[folderPath]?.second ?: 0
                            foldersMap[folderPath] = Pair(folderName, currentCount + 1)
                        }
                    }
                }

                val resultArray = Arguments.createArray()
                for ((folderPath, pair) in foldersMap) {
                    val map = Arguments.createMap().apply {
                        putString("path", folderPath)
                        putString("name", pair.first)
                        putInt("songCount", pair.second)
                    }
                    resultArray.pushMap(map)
                }

                withContext(Dispatchers.Main) {
                    promise.resolve(resultArray)
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    promise.reject("FOLDERS_ERROR", e.localizedMessage, e)
                }
            }
        }
    }

    @ReactMethod
    fun extractMetadata(filePath: String, promise: Promise) {
        coroutineScope.launch {
            val retriever = MediaMetadataRetriever()
            try {
                retriever.setDataSource(filePath)
                val title = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_TITLE)
                val artist = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ARTIST)
                val album = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ALBUM)
                val genre = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_GENRE)
                val bitrate = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE)
                val hasEmbeddedPicture = retriever.embeddedPicture != null

                val map = Arguments.createMap().apply {
                    putString("title", title)
                    putString("artist", artist)
                    putString("album", album)
                    putString("genre", genre)
                    putString("bitrate", bitrate)
                    putBoolean("hasEmbeddedPicture", hasEmbeddedPicture)
                }

                withContext(Dispatchers.Main) {
                    promise.resolve(map)
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    promise.reject("METADATA_ERROR", e.localizedMessage, e)
                }
            } finally {
                try {
                    retriever.release()
                } catch (_: Exception) {}
            }
        }
    }
}

