#!/bin/bash
# Запускає драйвер на симуляторі: ./start.sh <UDID> [каталог derivedData]
# Перед цим: встановлений Docudays (org.opentech.docudays.prototype) на цьому симуляторі.
UDID="${1:?вкажіть UDID симулятора}"
DD="${2:-/tmp/dd-driver}"
cd "$(dirname "$0")"
rm -f /tmp/dd-cmd.txt /tmp/dd-out.txt /tmp/dd-done
xcodebuild test -project Driver.xcodeproj -scheme DriverUITests \
  -destination "platform=iOS Simulator,id=$UDID" -derivedDataPath "$DD" \
  -only-testing:DriverUITests/DriverUITests/testDriver > /tmp/dd-driver.log 2>&1
