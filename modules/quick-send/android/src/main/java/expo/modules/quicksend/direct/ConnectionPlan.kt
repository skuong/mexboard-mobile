package expo.modules.quicksend.direct

import java.net.InetAddress
import javax.net.SocketFactory
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.seconds

class ConnectionAttempt(val address: String, val socketFactory: SocketFactory)

class ConnectionPlan(val attempts: List<ConnectionAttempt>, val problemIfUnreachable: DirectProblem) {
  val timeout: Duration
    get() = if (problemIfUnreachable == DirectProblem.NO_ANSWER) TIMEOUT_ON_SAME_NETWORK else TIMEOUT_WHEN_UNLIKELY

  companion object {
    val TIMEOUT_ON_SAME_NETWORK = 5.seconds
    val TIMEOUT_WHEN_UNLIKELY = 1_500.milliseconds

    fun of(addresses: List<String>, networks: PhoneNetworks): ConnectionPlan {
      val socketFactories = listOf(SocketFactory.getDefault()) + networks.socketFactoriesBesideDefault
      val attempts = addresses.flatMap { address -> socketFactories.map { ConnectionAttempt(address, it) } }
      return ConnectionPlan(attempts, likeliestProblem(addresses, networks))
    }

    private fun likeliestProblem(addresses: List<String>, networks: PhoneNetworks): DirectProblem {
      val addressesOnSameNetwork = addresses.map(InetAddress::getByName).filter(networks::isOnSameNetwork)
      val canAvoidVpn = networks.socketFactoriesBesideDefault.isNotEmpty()
      return when {
        addressesOnSameNetwork.isEmpty() -> DirectProblem.ANOTHER_NETWORK
        canAvoidVpn || !addressesOnSameNetwork.all(networks::isTakenByVpn) -> DirectProblem.NO_ANSWER
        else -> DirectProblem.VPN_ON_PHONE
      }
    }
  }
}
