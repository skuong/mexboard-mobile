package expo.modules.quicksend.direct

import java.net.InetAddress
import javax.net.SocketFactory

interface PhoneNetworks {
  val socketFactoriesBesideDefault: List<SocketFactory>

  fun isOnSameNetwork(address: InetAddress): Boolean

  fun isTakenByVpn(address: InetAddress): Boolean
}
