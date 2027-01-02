package expo.modules.quicksend.direct

import java.math.BigInteger
import java.net.InetAddress

fun isInSameSubnet(first: InetAddress, second: InetAddress, prefixLength: Int): Boolean {
  val firstBytes = first.address
  val secondBytes = second.address
  if (firstBytes.size != secondBytes.size) return false
  val hostBits = firstBytes.size * Byte.SIZE_BITS - prefixLength
  return BigInteger(1, firstBytes).shiftRight(hostBits) == BigInteger(1, secondBytes).shiftRight(hostBits)
}
