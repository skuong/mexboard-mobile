package expo.modules.quicksend.direct

enum class DirectProblem(val nameInApp: String) {
  VPN_ON_PHONE("vpn-on-phone"),
  ANOTHER_NETWORK("another-network"),
  NO_ANSWER("no-answer"),
  BROKEN_OFF("broken-off"),
}

class ComputerUnreachableException(val problem: DirectProblem) :
  Exception("The computer can't be reached: ${problem.nameInApp}")
