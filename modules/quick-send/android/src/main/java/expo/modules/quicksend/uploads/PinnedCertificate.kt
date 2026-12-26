package expo.modules.quicksend.uploads

import android.annotation.SuppressLint
import okhttp3.OkHttpClient
import java.security.MessageDigest
import java.security.cert.CertificateException
import java.security.cert.X509Certificate
import javax.net.ssl.SSLContext
import javax.net.ssl.X509TrustManager

@SuppressLint("CustomX509TrustManager")
class PinnedCertificate(private val sha256: ByteArray) : X509TrustManager {
  override fun checkServerTrusted(chain: Array<X509Certificate>, authType: String) {
    val shown = MessageDigest.getInstance("SHA-256").digest(chain.first().encoded)
    if (!MessageDigest.isEqual(shown, sha256)) throw CertificateException("Not the certificate this transfer expects")
  }

  override fun checkClientTrusted(chain: Array<X509Certificate>, authType: String) =
    throw CertificateException("Only used to check the computer")

  override fun getAcceptedIssuers(): Array<X509Certificate> = emptyArray()
}

fun OkHttpClient.Builder.trustOnly(certificate: PinnedCertificate): OkHttpClient.Builder {
  val context = SSLContext.getInstance("TLS").apply { init(null, arrayOf(certificate), null) }
  // Safe without a host name check, because the fingerprint already says which computer it is.
  return sslSocketFactory(context.socketFactory, certificate).hostnameVerifier { _, _ -> true }
}
