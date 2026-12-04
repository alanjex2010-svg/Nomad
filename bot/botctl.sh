#!/bin/bash
# Управление ботом Ushqyn, который работает в фоне (окно Терминала не нужно).
#   ./botctl.sh restart  — перезапустить (после правок кода или .env)
#   ./botctl.sh stop     — остановить
#   ./botctl.sh start    — запустить
#   ./botctl.sh status   — работает ли бот
#   ./botctl.sh log      — последние строки лога
cd "$(dirname "$0")"
LABEL="kz.ushqyn.bot"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
DOMAIN="gui/$(id -u)"

write_plist() {
  mkdir -p "$HOME/Library/LaunchAgents"
  cat > "$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array><string>$PWD/venv/bin/python</string><string>$PWD/bot.py</string></array>
  <key>WorkingDirectory</key><string>$PWD</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>10</integer>
  <key>StandardOutPath</key><string>$PWD/launchd.log</string>
  <key>StandardErrorPath</key><string>$PWD/launchd.log</string>
</dict>
</plist>
PL
}

case "$1" in
  start)
    write_plist
    launchctl bootstrap "$DOMAIN" "$PLIST" 2>/dev/null || launchctl kickstart "$DOMAIN/$LABEL"
    echo "✓ Бот запущен в фоне"
    ;;
  stop)
    launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null && echo "✓ Бот остановлен" || echo "Бот и так не запущен"
    ;;
  restart)
    write_plist
    if launchctl print "$DOMAIN/$LABEL" >/dev/null 2>&1; then
      launchctl kickstart -k "$DOMAIN/$LABEL"
    else
      launchctl bootstrap "$DOMAIN" "$PLIST"
    fi
    echo "✓ Бот перезапущен"
    ;;
  status)
    if launchctl print "$DOMAIN/$LABEL" 2>/dev/null | grep -q "state = running"; then
      echo "✓ Бот работает"
    else
      echo "✗ Бот не запущен. Запустить: ./botctl.sh start"
    fi
    ;;
  log)
    tail -n 30 bot.log
    ;;
  *)
    echo "Использование: ./botctl.sh start | stop | restart | status | log"
    ;;
esac
