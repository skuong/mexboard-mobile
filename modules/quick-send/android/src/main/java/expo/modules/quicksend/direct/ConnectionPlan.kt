package expo.modules.quicksend.direct

import java.net.InetAddress
import javax.net.SocketFactory
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.seconds

class ConnectionAttempt(val address: String, val socketFactory: SocketFactory)

class ConnectionPlan(val attempts: List<ConnectionAttempt>, val timeout: Duration) {
  companion object {
    val TIMEOUT_ON_SAME_NETWORK = 5.seconds
    val TIMEOUT_WHEN_UNLIKELY = 1_500.milliseconds

    fun of(addresses: List<String>, networks: PhoneNetworks): ConnectionPlan {
      val socketFactories = listOf(SocketFactory.getDefault()) + networks.socketFactoriesBesideDefault
      val attempts = addresses.flatMap { address -> socketFactories.map { ConnectionAttempt(address, it) } }
      val isLikelyReachable = addresses.map(InetAddress::getByName).any { isLikelyReachable(it, networks) }
      return ConnectionPlan(attempts, if (isLikelyReachable) TIMEOUT_ON_SAME_NETWORK else TIMEOUT_WHEN_UNLIKELY)
    }

    private fun isLikelyReachable(address: InetAddress, networks: PhoneNetworks): Boolean {
      val canAvoidVpn = networks.socketFactoriesBesideDefault.isNotEmpty() || !networks.isTakenByVpn(address)
      return networks.isOnSameNetwork(address) && canAvoidVpn
    }
  }
}
