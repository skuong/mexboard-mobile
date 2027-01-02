package expo.modules.quicksend.direct

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.RouteInfo
import android.os.Build
import java.io.IOException
import java.net.InetAddress
import javax.net.SocketFactory

class AndroidPhoneNetworks(context: Context) : PhoneNetworks {
  private val connectivity = context.getSystemService(ConnectivityManager::class.java)
  private val defaultNetwork = connectivity.activeNetwork

  @Suppress("DEPRECATION")
  private val localNetworks = connectivity.allNetworks.filter(::isWifiOrCable)

  val hasLocalNetwork get() = localNetworks.isNotEmpty()

  override val socketFactoriesBesideDefault: List<SocketFactory> by lazy {
    localNetworks.filter { it != defaultNetwork }.map { it.socketFactory }.filter(::isAllowedByVpn)
  }

  override fun isOnSameNetwork(address: InetAddress): Boolean =
    localNetworks
      .flatMap { connectivity.getLinkProperties(it)?.linkAddresses.orEmpty() }
      .any { isInSameSubnet(address, it.address, it.prefixLength) }

  override fun isTakenByVpn(address: InetAddress): Boolean {
    val network = defaultNetwork ?: return false
    if (!hasTransport(network, NetworkCapabilities.TRANSPORT_VPN)) return false
    val routes = connectivity.getLinkProperties(network)?.routes.orEmpty()
    val route = routes.filter { it.matches(address) }.maxByOrNull { it.destination.prefixLength } ?: return false
    return Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU || route.type == RouteInfo.RTN_UNICAST
  }

  private fun isWifiOrCable(network: Network): Boolean {
    val isVpn = hasTransport(network, NetworkCapabilities.TRANSPORT_VPN)
    val isLocal = hasTransport(network, NetworkCapabilities.TRANSPORT_WIFI) ||
      hasTransport(network, NetworkCapabilities.TRANSPORT_ETHERNET)
    return isLocal && !isVpn
  }

  private fun hasTransport(network: Network, transport: Int): Boolean =
    connectivity.getNetworkCapabilities(network)?.hasTransport(transport) == true

  private fun isAllowedByVpn(socketFactory: SocketFactory): Boolean = try {
    socketFactory.createSocket().close()
    true
  } catch (_: IOException) {
    false
  }
}
