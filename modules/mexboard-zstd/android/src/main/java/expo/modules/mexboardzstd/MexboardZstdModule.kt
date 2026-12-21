package expo.modules.mexboardzstd

import com.github.luben.zstd.Zstd
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * zstd, for compressing sent files before they are sealed. Runs off the JS
 * thread, since a chunk is up to 4 MiB.
 */
class MexboardZstdModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("MexboardZstd")

    AsyncFunction("compress") { data: ByteArray, level: Int ->
      Zstd.compress(data, level)
    }

    // Fails when the data unpacks to more than maxLength bytes.
    AsyncFunction("decompress") { data: ByteArray, maxLength: Int ->
      Zstd.decompress(data, maxLength)
    }
  }
}
