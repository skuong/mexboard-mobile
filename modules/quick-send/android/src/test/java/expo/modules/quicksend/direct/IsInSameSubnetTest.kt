package expo.modules.quicksend.direct

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.net.InetAddress

class IsInSameSubnetTest {
  @Test
  fun comparesOnlyTheNetworkPartOfTheAddresses() {
    assertTrue(isInSubnetOfPhone("192.168.1.5", "192.168.1.200", 24))
    assertFalse(isInSubnetOfPhone("192.168.2.5", "192.168.1.200", 24))
    assertTrue(isInSubnetOfPhone("192.168.2.5", "192.168.1.200", 22))
    assertFalse(isInSubnetOfPhone("192.168.1.5", "192.168.1.6", 32))
  }

  @Test
  fun anIpv4AddressIsNeverInAnIpv6Subnet() {
    assertFalse(isInSubnetOfPhone("192.168.1.5", "fe80::1", 64))
  }

  private fun isInSubnetOfPhone(computer: String, phone: String, prefixLength: Int) =
    isInSameSubnet(InetAddress.getByName(computer), InetAddress.getByName(phone), prefixLength)
}
