package expo.modules.quicksend

/** How a send from the tile went, with the toast that says so. The toast never repeats the clip. */
enum class SendOutcome(val message: Int) {
  SENT(R.string.quick_send_sent),
  SIGNED_OUT(R.string.quick_send_signed_out),
  ENCRYPTION_NOT_READY(R.string.quick_send_encryption_not_ready),
  TOO_LONG(R.string.quick_send_too_long),
  REFUSED(R.string.quick_send_refused),
  DAILY_LIMIT(R.string.quick_send_daily_limit),
  OFFLINE(R.string.quick_send_offline),
}
