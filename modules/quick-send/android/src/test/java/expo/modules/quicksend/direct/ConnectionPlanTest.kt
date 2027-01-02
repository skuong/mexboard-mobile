package expo.modules.quicksend.direct

import org.junit.Assert.assertEquals
import org.junit.Test
import java.net.Socket
import javax.net.SocketFactory

class ConnectionPlanTest {
  private val addresses = listOf("172.17.0.1", "192.168.1.5")

  @Test
  fun triesEveryAddressThroughEveryNetwork() {
    val wifi = UnusedSocketFactory()
    val plan = ConnectionPlan.of(addresses, FakePhoneNetworks(socketFactoriesBesideDefault = listOf(wifi)))
    val default = SocketFactory.getDefault()
    assertEquals(
      listOf("172.17.0.1" to default, "172.17.0.1" to wifi, "192.168.1.5" to default, "192.168.1.5" to wifi),
      plan.attempts.map { it.address to it.socketFactory },
    )
  }

  @Test
  fun givesSlowWifiTimeWhenTheComputerIsOnTheSameNetwork() {
    val plan = ConnectionPlan.of(addresses, FakePhoneNetworks(addressOnSameNetwork = "192.168.1.5"))
    assertEquals(DirectProblem.NO_ANSWER, plan.problemIfUnreachable)
    assertEquals(ConnectionPlan.TIMEOUT_ON_SAME_NETWORK, plan.timeout)
  }

  @Test
  fun givesUpSoonOnAComputerThatIsElsewhere() {
    val plan = ConnectionPlan.of(addresses, FakePhoneNetworks())
    assertEquals(DirectProblem.ANOTHER_NETWORK, plan.problemIfUnreachable)
    assertEquals(ConnectionPlan.TIMEOUT_WHEN_UNLIKELY, plan.timeout)
  }

  @Test
  fun givesUpSoonWhenAVpnTakesTheConnection() {
    val networks = FakePhoneNetworks(addressOnSameNetwork = "192.168.1.5", isVpnTakingEverything = true)
    val plan = ConnectionPlan.of(addresses, networks)
    assertEquals(DirectProblem.VPN_ON_PHONE, plan.problemIfUnreachable)
    assertEquals(ConnectionPlan.TIMEOUT_WHEN_UNLIKELY, plan.timeout)
  }

  @Test
  fun givesSlowWifiTimeWhenTheVpnLetsTheAppUseWifi() {
    val networks = FakePhoneNetworks(
      addressOnSameNetwork = "192.168.1.5",
      isVpnTakingEverything = true,
      socketFactoriesBesideDefault = listOf(UnusedSocketFactory()),
    )
    val plan = ConnectionPlan.of(addresses, networks)
    assertEquals(DirectProblem.NO_ANSWER, plan.problemIfUnreachable)
    assertEquals(ConnectionPlan.TIMEOUT_ON_SAME_NETWORK, plan.timeout)
  }
}

private class UnusedSocketFactory : SocketFactory() {
  override fun createSocket(host: String?, port: Int) = Socket()
  override fun createSocket(host: String?, port: Int, localHost: java.net.InetAddress?, localPort: Int) = Socket()
  override fun createSocket(host: java.net.InetAddress?, port: Int) = Socket()
  override fun createSocket(host: java.net.InetAddress?, port: Int, local: java.net.InetAddress?, localPort: Int) = Socket()
}
