/* Linux Quest 미션별 정답 (화면의 "정답 보기"가 보여 줘요).
 * 값은 터미널에 차례대로 입력할 명령 목록이에요. '#' 로 시작하는 줄은 설명이에요 (vi 편집기 안에서 누를 키 등).
 * 정답이 실제로 미션을 통과하는지는 node linux/tools/validate-answers.js 가 엔진으로 실행해 확인해요 (vi 미션 제외). */
window.LINUX_ANSWERS = {
  // 기초 탐색
  pwd: ['pwd'],
  ls: ['ls'],
  'ls-a': ['ls -a'],
  cd: ['cd projects/api-server'],
  cat: ['cat config.txt'],
  'ls-l': ['ls -l'],

  // 파일·폴더 다루기
  mkdir: ['mkdir backup'],
  touch: ['touch batch.log'],
  'echo-redirect': ['echo "STAGE=production" > deploy.env'],
  'echo-append': ['echo "REGION=ap-northeast-2" >> deploy.env'],
  cp: ['cp config.txt config.txt.bak'],
  mv: ['mv draft_report.txt final_report.txt'],
  rm: ['rm temp_cache.tmp'],
  'rm-r': ['rm -r old_version'],
  'mkdir-p': ['mkdir -p releases/2026/v1'],
  'cp-r': ['cp -r static static_backup'],
  'rm-f': ['rm -f temp.lock'],

  // 권한
  chmod: ['chmod u+x deploy.sh'],
  'chmod-755': ['chmod 755 deploy_all.sh'],
  'chmod-644': ['chmod 644 db_config.yml'],

  // 검색·조회
  wc: ['wc -l access.log'],
  head: ['head -n 5 server_list.txt'],
  tail: ['tail -n 5 deploy_history.log'],
  'wc-w': ['wc -w commit_message.txt'],
  grep: ['grep ERROR server.log'],
  find: ['find . -name "treasure.txt"'],
  'grep-i': ['grep -i error mixed.log'],
  'find-type': ['find projects2 -type d'],
  'grep-r': ['grep -r FATAL logs'],

  // 파이프·조합
  'chain-cd-ls': ['cd workspace && ls'],
  pipe: ['cat access.log | grep 404 | wc -l'],
  'sort-uniq': ['sort access_ip.log | uniq'],
  'uniq-c': ['sort access_ip2.log | uniq -c'],
  'chain-mkdir-touch': ['mkdir release && touch release/CHANGELOG.md'],
  'final-boss': ['grep "2026-08-15" today.log | grep ERROR | wc -l > daily_report.txt'],

  // 텍스트 가공
  'sed-basic': ["sed 's/old-domain.com/new-domain.com/' nginx.conf"],
  'awk-column': ["awk '{print $1}' access2.log"],
  'awk-delim': ["awk -F, '{print $3}' metrics.csv"],
  'xargs-cleanup': ['find project3 -name "*.tmp" | xargs rm'],
  'grep-awk-combo': ["grep 404 access2.log | awk '{print $1}'"],

  // 네트워크·포트
  'curl-basic': ['curl http://localhost:8080'],
  'curl-head': ['curl -I http://localhost:8080'],
  'curl-refused': ['curl http://localhost:8081'],
  'netstat-ports': ['netstat -tlnp'],
  'lsof-port': ['lsof -i :3000'],
  'kill-port-combo': ['lsof -i :8080', 'kill 5555'],

  // 프로세스·백그라운드
  'ps-aux': ['ps aux'],
  'kill-normal': ['kill 3001'],
  'kill-9': ['kill -9 4099'],
  'bg-amp': ['sleep 100 &'],
  'nohup-jobs': ['nohup sleep 200 &', 'jobs'],

  // 서비스·시스템
  'systemctl-status': ['systemctl status api-server'],
  'df-h': ['df -h'],
  'systemctl-restart': ['systemctl restart nginx'],
  journalctl: ['journalctl -u payment-worker'],
  'du-sh': ['du -sh /var/log/*'],
  'free-m': ['free -m', 'ps aux', 'kill 9002'],

  // Docker
  'docker-ps': ['docker ps'],
  'docker-ps-a': ['docker ps -a'],
  'docker-logs': ['docker logs api-server'],
  'docker-restart-combo': ['docker stop api-server && docker start api-server'],
  'docker-cleanup': ['docker rm old-worker'],

  // vi 편집기 (편집기 안에서 누르는 키는 # 줄로 설명해요)
  'vi-insert-save': ['vi empty.txt', '# i 를 눌러 입력 모드로 → Hello Vim 입력 → Esc', ':wq'],
  'vi-quit-nosave': ['vi readonly.conf', '# i 를 눌러 아무 글자나 입력 → Esc', ':q!'],
  'vi-delete-line': ['vi app.env', '# j 로 DEBUG=true 줄까지 내려가서 dd', ':wq'],
  'vi-append-line': ['vi app.env', '# G 로 마지막 줄로 이동 → o → TIMEOUT=30 입력 → Esc', ':wq'],
  'vi-final': ['vi server.conf', '# 오타가 있는 PORT 줄에서 dd → O → PORT=8080 입력 → Esc', '# G 로 마지막 줄로 이동 → o → MAX_CONN=100 입력 → Esc', ':wq'],
};
