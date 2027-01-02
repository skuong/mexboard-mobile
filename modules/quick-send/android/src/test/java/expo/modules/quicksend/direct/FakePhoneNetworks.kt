package expo.modules.quicksend.direct

import java.net.InetAddress
import javax.net.SocketFactory

class FakePhoneNetworks(
  private val addressOnSameNetwork: String? = null,
  private val isVpnTakingEverything: Boolean = false,
  override val socketFactoriesBesideDefault: List<SocketFactory> = emptyList(),
) : PhoneNetworks {
  override fun isOnSameNetwork(address: InetAddress) = address.hostAddress == addressOnSameNetwork

  override fun isTakenByVpn(address: InetAddress) = isVpnTakingEverything
}
