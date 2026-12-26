package expo.modules.quicksend.downloads

import java.io.File

class FileToReceive(val destination: File, val size: Long, val key: ByteArray, val isCompressed: Boolean)

class DirectDownload(val transferId: String, val files: List<FileToReceive>)
