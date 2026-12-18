# 日本の年間カレンダー

内閣府「国民の祝日について」のCSVをShift_JISから変換し、日付と名称をHTML内に収録した。出典 https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html 。CSV https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv 。取得日 2026-12-18。データは内閣府の公開データを加工したもの。対象範囲は画面に表示され、範囲外は祝日を推定しない。更新時はCSVを取得してShift_JISで読み込み、HTMLの holidays オブジェクトを置き換え、収録範囲と特例を検証する。
