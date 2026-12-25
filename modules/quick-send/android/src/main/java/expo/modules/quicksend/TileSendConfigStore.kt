package expo.modules.quicksend

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Log
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * Keeps the tile's [TileSendConfig] in the app's private storage, sealed with
 * an AES key that never leaves the Android Keystore, since it holds the
 * session token and the clip key.
 */
class TileSendConfigStore(context: Context) {
  private val preferences = context.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE)

  fun save(config: TileSendConfig) {
    val cipher = Cipher.getInstance(TRANSFORMATION)
    cipher.init(Cipher.ENCRYPT_MODE, keystoreKey())
    val sealed = cipher.iv + cipher.doFinal(config.toJson().toByteArray())
    preferences.edit().putString(CONFIG_KEY, Base64Url.encode(sealed)).apply()
  }

  /** Whether someone is signed in, without opening what is saved. */
  fun isSaved(): Boolean = preferences.contains(CONFIG_KEY)

  /** Null when the app hasn't saved one, or the saved one can't be read. */
  fun load(): TileSendConfig? {
    val saved = preferences.getString(CONFIG_KEY, null) ?: return null
    return try {
      val sealed = Base64Url.decode(saved)
      val cipher = Cipher.getInstance(TRANSFORMATION)
      val iv = sealed.copyOfRange(0, IV_LENGTH)
      cipher.init(Cipher.DECRYPT_MODE, keystoreKey(), GCMParameterSpec(TAG_BITS, iv))
      TileSendConfig.fromJson(String(cipher.doFinal(sealed, IV_LENGTH, sealed.size - IV_LENGTH)))
    } catch (error: Exception) {
      Log.w(TAG, "Could not read the saved send settings", error)
      null
    }
  }

  fun clear() {
    preferences.edit().remove(CONFIG_KEY).apply()
  }

  private fun keystoreKey(): SecretKey {
    val keyStore = KeyStore.getInstance(ANDROID_KEYSTORE).apply { load(null) }
    (keyStore.getKey(KEY_ALIAS, null) as? SecretKey)?.let { return it }

    val spec = KeyGenParameterSpec.Builder(KEY_ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
      .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
      .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
      .build()
    return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, ANDROID_KEYSTORE)
      .apply { init(spec) }
      .generateKey()
  }

  private companion object {
    const val TAG = "MexboardQuickSend"
    const val PREFERENCES_NAME = "mexboard.quick-send"
    const val CONFIG_KEY = "tile-send-config"
    const val ANDROID_KEYSTORE = "AndroidKeyStore"
    const val KEY_ALIAS = "mexboard.quick-send.config"
    const val TRANSFORMATION = "AES/GCM/NoPadding"
    const val IV_LENGTH = 12
    const val TAG_BITS = 128
  }
}
