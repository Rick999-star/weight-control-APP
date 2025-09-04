document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('weightForm');
    const recordList = document.getElementById('recordList');
    const ctx = document.getElementById('weightChart').getContext('2d');

    let chart; // グラフのインスタンスを保持する変数

    // ローカルストレージからデータを読み込む
    const getRecords = () => {
        return JSON.parse(localStorage.getItem('weightRecords')) || [];
    };

    // ローカルストレージにデータを保存する
    const saveRecords = (records) => {
        localStorage.setItem('weightRecords', JSON.stringify(records));
    };

    // グラフを描画（または更新）する関数
    const renderChart = () => {
        const records = getRecords();
        
        // 日付順にソート
        records.sort((a, b) => new Date(a.date) - new Date(b.date));

        const labels = records.map(record => record.date);
        const data = records.map(record => record.weight);

        if (chart) {
            chart.destroy(); // 既存のグラフがあれば破棄
        }

        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: '体重 (kg)',
                    data: data,
                    borderColor: 'rgba(0, 123, 255, 1)',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    fill: true,
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: false // Y軸は0から始まらないように
                    }
                }
            }
        });
    };

    // 記録一覧を描画する関数
    const renderRecords = () => {
        const records = getRecords();
        recordList.innerHTML = ''; // 一覧をクリア

        // 日付が新しい順に表示
        records.sort((a, b) => new Date(b.date) - new Date(a.date));

        records.forEach((record, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.date}</td>
                <td>${record.weight}</td>
                <td><button class="delete-btn" data-index="${index}">削除</button></td>
            `;
            recordList.appendChild(row);
        });
    };

    // フォーム送信時の処理
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // フォームのデフォルトの送信動作をキャンセル

        const date = document.getElementById('date').value;
        const weight = document.getElementById('weight').value;

        if (!date || !weight) {
            alert('日付と体重を入力してください。');
            return;
        }

        const records = getRecords();
        records.push({ date, weight });
        saveRecords(records);

        form.reset(); // フォームをリセット
        renderRecords();
        renderChart();
    });

    // 削除ボタンの処理（イベント委任）
    recordList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const indexToDelete = e.target.dataset.index;
            let records = getRecords();
            // 新しい順にソートされた状態のインデックスなので、元の配列から削除するために再計算が必要
            // もっとも単純な方法は、日付と体重が一致するものを探して消すことです
            const reversedRecords = records.sort((a, b) => new Date(b.date) - new Date(a.date));
            const recordToDelete = reversedRecords[indexToDelete];
            
            records = getRecords().filter(record => !(record.date === recordToDelete.date && record.weight === recordToDelete.weight));

            saveRecords(records);
            renderRecords();
            renderChart();
        }
    });

    // 初期表示
    renderRecords();
    renderChart();
});