#!/bin/bash
# Клієнт драйвера: ./dd.sh <команда...>  (див. README.md). Чекає на відповідь до 60 с.
CMD="$*"
rm -f /tmp/dd-done /tmp/dd-out.txt
printf '%s' "$CMD" > /tmp/dd-cmd.txt
for _ in $(seq 1 300); do
  if [ -f /tmp/dd-done ]; then cat /tmp/dd-out.txt; echo; exit 0; fi
  sleep 0.2
done
echo "TIMEOUT: драйвер не відповів (запущено start.sh?)" >&2
exit 1
