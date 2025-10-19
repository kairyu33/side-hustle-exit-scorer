/**
 * 副業撤退判断スコアリングアプリ - 拡張版
 * ★5機能追加: 履歴管理、複数副業比較、ROI計算
 */

// 評価項目の定義
const EVALUATION_ITEMS = [
    { id: 'profitability', name: '収益性', weight: 1.2 },
    { id: 'growth', name: '成長性', weight: 1.1 },
    { id: 'motivation', name: 'やりがい', weight: 0.9 },
    { id: 'timeEfficiency', name: '時間効率', weight: 1.1 },
    { id: 'skillDevelopment', name: 'スキル向上', weight: 0.8 },
    { id: 'marketDemand', name: '市場需要', weight: 1.0 },
    { id: 'competition', name: '競争環境', weight: 0.9 },
    { id: 'workLifeBalance', name: 'ワークライフバランス', weight: 1.0 },
    { id: 'scalability', name: '拡張性', weight: 1.0 },
    { id: 'sustainability', name: '持続可能性', weight: 1.0 }
];

// Chart.jsのCDNを動的に読み込む
const chartScript = document.createElement('script');
chartScript.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
document.head.appendChild(chartScript);

// グローバル変数
let radarChart = null;
let timelineChart = null;
let comparisonRadarChart = null;
let comparisonBarChart = null;
let currentHustleIndex = 0;
let sideHustles = [];
let historyData = [];

/**
 * ページ読み込み時の初期化処理
 */
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    initializeSliders();
    setupFormSubmission();
    setupFinancialInputListeners();
    renderTabs();
    loadCurrentHustle();
});

/**
 * LocalStorageからデータを読み込み
 */
function loadFromLocalStorage() {
    const savedHustles = localStorage.getItem('sideHustles');
    const savedHistory = localStorage.getItem('historyData');

    if (savedHustles) {
        sideHustles = JSON.parse(savedHustles);
    } else {
        // 初回起動時は空の副業を1つ作成
        sideHustles = [{
            id: Date.now(),
            name: '副業 1',
            basicInfo: {},
            scores: {},
            totalScore: 0,
            lastUpdated: new Date().toISOString()
        }];
    }

    if (savedHistory) {
        historyData = JSON.parse(savedHistory);
    }
}

/**
 * LocalStorageに保存
 */
function saveToLocalStorage() {
    localStorage.setItem('sideHustles', JSON.stringify(sideHustles));
    localStorage.setItem('historyData', JSON.stringify(historyData));
}

/**
 * タブをレンダリング
 */
function renderTabs() {
    const tabsContainer = document.getElementById('sideHustleTabs');
    const existingTabs = tabsContainer.querySelectorAll('.tab');

    // 既存のタブを削除
    existingTabs.forEach(tab => tab.remove());

    // 新しいタブを作成
    sideHustles.forEach((hustle, index) => {
        const tab = document.createElement('button');
        tab.className = 'tab' + (index === currentHustleIndex ? ' active' : '');
        tab.dataset.hustle = index;
        tab.textContent = hustle.name || `副業 ${index + 1}`;
        tab.onclick = () => switchHustle(index);

        // 追加ボタンの前に挿入
        const addBtn = tabsContainer.querySelector('.add-tab-btn');
        tabsContainer.insertBefore(tab, addBtn);
    });
}

/**
 * 副業を切り替え
 */
function switchHustle(index) {
    // 現在の副業を保存
    saveCurrentHustle();

    // 新しい副業に切り替え
    currentHustleIndex = index;
    loadCurrentHustle();
    renderTabs();
}

/**
 * 現在の副業のデータをフォームから保存
 */
function saveCurrentHustle() {
    const currentHustle = sideHustles[currentHustleIndex];

    // 基本情報を保存
    currentHustle.basicInfo = {
        name: document.getElementById('hustleName').value || `副業 ${currentHustleIndex + 1}`,
        monthlyRevenue: parseFloat(document.getElementById('monthlyRevenue').value) || 0,
        monthlyExpense: parseFloat(document.getElementById('monthlyExpense').value) || 0,
        monthlyHours: parseFloat(document.getElementById('monthlyHours').value) || 0,
        mainJobHourlyRate: parseFloat(document.getElementById('mainJobHourlyRate').value) || 0
    };

    // スコアを保存
    currentHustle.scores = {};
    EVALUATION_ITEMS.forEach(item => {
        const slider = document.getElementById(item.id);
        currentHustle.scores[item.id] = parseInt(slider.value);
    });

    currentHustle.name = currentHustle.basicInfo.name;
    currentHustle.lastUpdated = new Date().toISOString();

    saveToLocalStorage();
}

/**
 * 現在の副業のデータをフォームに読み込み
 */
function loadCurrentHustle() {
    const currentHustle = sideHustles[currentHustleIndex];

    // 基本情報を読み込み
    if (currentHustle.basicInfo) {
        document.getElementById('hustleName').value = currentHustle.basicInfo.name || '';
        document.getElementById('monthlyRevenue').value = currentHustle.basicInfo.monthlyRevenue || '';
        document.getElementById('monthlyExpense').value = currentHustle.basicInfo.monthlyExpense || '';
        document.getElementById('monthlyHours').value = currentHustle.basicInfo.monthlyHours || '';
        document.getElementById('mainJobHourlyRate').value = currentHustle.basicInfo.mainJobHourlyRate || '';

        // ROI計算を実行
        calculateROI();
    }

    // スコアを読み込み
    if (currentHustle.scores) {
        EVALUATION_ITEMS.forEach(item => {
            const slider = document.getElementById(item.id);
            const valueDisplay = document.getElementById(`${item.id}-value`);
            const value = currentHustle.scores[item.id] || 5;
            slider.value = value;
            valueDisplay.textContent = value;
            updateSliderColor(slider, value);
        });
    }

    // 結果セクションを非表示
    document.getElementById('resultsSection').style.display = 'none';
}

/**
 * 新しい副業を追加
 */
function addNewSideHustle() {
    saveCurrentHustle();

    const newHustle = {
        id: Date.now(),
        name: `副業 ${sideHustles.length + 1}`,
        basicInfo: {},
        scores: {},
        totalScore: 0,
        lastUpdated: new Date().toISOString()
    };

    sideHustles.push(newHustle);
    currentHustleIndex = sideHustles.length - 1;

    saveToLocalStorage();
    renderTabs();
    loadCurrentHustle();
}

/**
 * 財務情報入力のリスナーを設定
 */
function setupFinancialInputListeners() {
    const inputs = ['monthlyRevenue', 'monthlyExpense', 'monthlyHours', 'mainJobHourlyRate'];
    inputs.forEach(id => {
        const input = document.getElementById(id);
        input.addEventListener('input', calculateROI);
    });
}

/**
 * ROI計算
 */
function calculateROI() {
    const revenue = parseFloat(document.getElementById('monthlyRevenue').value) || 0;
    const expense = parseFloat(document.getElementById('monthlyExpense').value) || 0;
    const hours = parseFloat(document.getElementById('monthlyHours').value) || 0;
    const mainJobRate = parseFloat(document.getElementById('mainJobHourlyRate').value) || 0;

    // 計算
    const netProfit = revenue - expense;
    const hourlyWage = hours > 0 ? netProfit / hours : 0;
    const annualRevenue = netProfit * 12;
    const roi = expense > 0 ? ((netProfit / expense) * 100) : 0;

    // 表示
    const roiDisplay = document.getElementById('roiDisplay');
    if (revenue > 0 || expense > 0 || hours > 0) {
        roiDisplay.style.display = 'block';

        document.getElementById('netProfit').textContent = `¥${netProfit.toLocaleString()}`;
        document.getElementById('hourlyWage').textContent = `¥${Math.round(hourlyWage).toLocaleString()}`;
        document.getElementById('annualRevenue').textContent = `¥${annualRevenue.toLocaleString()}`;
        document.getElementById('roiPercentage').textContent = `${roi.toFixed(1)}%`;

        // 本業との比較
        const comparisonEl = document.getElementById('wageComparison');
        if (mainJobRate > 0) {
            const diff = hourlyWage - mainJobRate;
            const percentage = ((hourlyWage / mainJobRate) * 100).toFixed(1);

            if (diff > 0) {
                comparisonEl.textContent = `+¥${Math.round(diff).toLocaleString()} (${percentage}%)`;
                comparisonEl.style.color = '#10b981';
            } else {
                comparisonEl.textContent = `¥${Math.round(diff).toLocaleString()} (${percentage}%)`;
                comparisonEl.style.color = '#ef4444';
            }
        } else {
            comparisonEl.textContent = '-';
        }
    } else {
        roiDisplay.style.display = 'none';
    }
}

/**
 * スライダーの初期化と値表示の設定
 */
function initializeSliders() {
    EVALUATION_ITEMS.forEach(item => {
        const slider = document.getElementById(item.id);
        const valueDisplay = document.getElementById(`${item.id}-value`);

        if (slider && valueDisplay) {
            valueDisplay.textContent = slider.value;
            slider.addEventListener('input', (e) => {
                valueDisplay.textContent = e.target.value;
                updateSliderColor(slider, e.target.value);
            });
            updateSliderColor(slider, slider.value);
        }
    });
}

/**
 * スライダーの色を値に応じて変更
 */
function updateSliderColor(slider, value) {
    const percentage = (value / 10) * 100;
    const color = getColorByValue(value);
    slider.style.background = `linear-gradient(to right, ${color} ${percentage}%, #d1d5db ${percentage}%)`;
}

/**
 * 値に応じた色を返す
 */
function getColorByValue(value) {
    if (value >= 7) return '#10b981';
    if (value >= 4) return '#f59e0b';
    return '#ef4444';
}

/**
 * フォーム送信処理の設定
 */
function setupFormSubmission() {
    const form = document.getElementById('evaluationForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        calculateAndDisplayResults();
    });
}

/**
 * スコアを計算して結果を表示
 */
function calculateAndDisplayResults() {
    saveCurrentHustle();

    const scores = sideHustles[currentHustleIndex].scores;

    // 総合スコアを計算
    let totalWeightedScore = 0;
    let totalWeight = 0;

    EVALUATION_ITEMS.forEach(item => {
        totalWeightedScore += scores[item.id] * item.weight;
        totalWeight += item.weight;
    });

    const finalScore = Math.round((totalWeightedScore / totalWeight) * 10);
    sideHustles[currentHustleIndex].totalScore = finalScore;

    saveToLocalStorage();
    displayResults(finalScore, scores);

    document.getElementById('resultsSection').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

/**
 * 結果を表示
 */
function displayResults(totalScore, scores) {
    const resultsSection = document.getElementById('resultsSection');
    resultsSection.style.display = 'block';

    document.getElementById('totalScore').textContent = totalScore;
    displayJudgment(totalScore);
    displayScoreBreakdown(scores);
    displayInsights(scores);
    displayRecommendations(totalScore, scores);
    displayRadarChart(scores);
}

/**
 * 判定結果を表示
 */
function displayJudgment(score) {
    const judgmentCard = document.getElementById('judgmentCard');
    const judgmentIcon = document.getElementById('judgmentIcon');
    const judgmentTitle = document.getElementById('judgmentTitle');
    const judgmentMessage = document.getElementById('judgmentMessage');

    judgmentCard.className = 'judgment-card';

    if (score >= 70) {
        judgmentCard.classList.add('continue');
        judgmentIcon.textContent = '🎉';
        judgmentTitle.textContent = '継続推奨';
        judgmentMessage.textContent = 'この副業は継続する価値があります！強みをさらに伸ばしながら、戦略的に成長させていきましょう。';
    } else if (score >= 40) {
        judgmentCard.classList.add('review');
        judgmentIcon.textContent = '🤔';
        judgmentTitle.textContent = '要検討';
        judgmentMessage.textContent = '改善の余地があります。弱点を克服するか、別の副業も検討する時期かもしれません。';
    } else {
        judgmentCard.classList.add('exit');
        judgmentIcon.textContent = '⚠️';
        judgmentTitle.textContent = '撤退推奨';
        judgmentMessage.textContent = 'この副業からの撤退を真剣に検討すべきです。リソースをより有望な機会に振り向けることをお勧めします。';
    }
}

/**
 * スコア内訳を表示
 */
function displayScoreBreakdown(scores) {
    const breakdownContainer = document.getElementById('scoreBreakdown');
    breakdownContainer.innerHTML = '';

    EVALUATION_ITEMS.forEach(item => {
        const scoreValue = scores[item.id];
        const scoreItem = document.createElement('div');
        scoreItem.className = 'score-item';

        scoreItem.innerHTML = `
            <div class="score-item-name">${item.name}</div>
            <div class="score-item-value">${scoreValue} / 10</div>
        `;

        const color = getColorByValue(scoreValue);
        scoreItem.style.borderLeftColor = color;
        scoreItem.querySelector('.score-item-value').style.color = color;

        breakdownContainer.appendChild(scoreItem);
    });
}

/**
 * 強み・弱みを分析して表示
 */
function displayInsights(scores) {
    const strengths = [];
    const weaknesses = [];

    EVALUATION_ITEMS.forEach(item => {
        const score = scores[item.id];
        if (score >= 7) {
            strengths.push(item.name);
        } else if (score <= 3) {
            weaknesses.push(item.name);
        }
    });

    const strengthsList = document.getElementById('strengthsList');
    strengthsList.innerHTML = '';

    if (strengths.length > 0) {
        strengths.forEach(strength => {
            const li = document.createElement('li');
            li.textContent = strength;
            strengthsList.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = '明確な強みが見つかりませんでした';
        li.style.color = 'var(--text-secondary)';
        strengthsList.appendChild(li);
    }

    const weaknessesList = document.getElementById('weaknessesList');
    weaknessesList.innerHTML = '';

    if (weaknesses.length > 0) {
        weaknesses.forEach(weakness => {
            const li = document.createElement('li');
            li.textContent = weakness;
            weaknessesList.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = '重大な弱点は見つかりませんでした';
        li.style.color = 'var(--text-secondary)';
        weaknessesList.appendChild(li);
    }
}

/**
 * 推奨事項を生成して表示
 */
function displayRecommendations(totalScore, scores) {
    const recommendationsList = document.getElementById('recommendationsList');
    recommendationsList.innerHTML = '';

    const recommendations = generateRecommendations(totalScore, scores);

    recommendations.forEach(rec => {
        const recItem = document.createElement('div');
        recItem.className = 'recommendation-item';
        recItem.innerHTML = `
            <h5>${rec.title}</h5>
            <p>${rec.description}</p>
        `;
        recommendationsList.appendChild(recItem);
    });
}

/**
 * スコアに基づいて推奨事項を生成
 */
function generateRecommendations(totalScore, scores) {
    const recommendations = [];

    if (totalScore >= 70) {
        recommendations.push({
            title: '🚀 スケールアップを検討',
            description: '順調に成長しています。規模拡大や自動化により、さらなる収益向上を目指しましょう。'
        });

        if (scores.scalability >= 7) {
            recommendations.push({
                title: '📈 外注・システム化を検討',
                description: '拡張性が高いので、業務の一部を外注したり、システム化することで効率を高められます。'
            });
        }

        if (scores.skillDevelopment >= 7) {
            recommendations.push({
                title: '💡 専門性を活かした展開',
                description: '身につけたスキルを活かして、関連サービスや商品の展開を検討してみましょう。'
            });
        }
    } else if (totalScore >= 40) {
        recommendations.push({
            title: '🔍 改善ポイントの特定',
            description: '低評価の項目に注目し、3ヶ月以内に具体的な改善策を実行しましょう。'
        });

        if (scores.profitability <= 4) {
            recommendations.push({
                title: '💰 収益モデルの見直し',
                description: '価格設定、顧客層、提供価値を再検討し、収益性を高める方法を探りましょう。'
            });
        }

        if (scores.timeEfficiency <= 4) {
            recommendations.push({
                title: '⏱️ 業務効率化を優先',
                description: 'ツール導入やプロセス改善により、時間効率を2倍にすることを目標にしましょう。'
            });
        }

        if (scores.growth <= 4) {
            recommendations.push({
                title: '📊 市場調査を実施',
                description: '成長の余地があるか市場を再調査し、ピボットの可能性も検討しましょう。'
            });
        }

        recommendations.push({
            title: '⏳ 期限を設定',
            description: '6ヶ月後に再評価し、スコアが60点を超えなければ撤退を検討しましょう。'
        });
    } else {
        recommendations.push({
            title: '🛑 撤退計画の策定',
            description: '3ヶ月以内に段階的に撤退し、リソースを他の機会に振り向けましょう。'
        });

        recommendations.push({
            title: '📝 振り返りと学習',
            description: 'この経験から学んだことを整理し、次の挑戦に活かしましょう。'
        });

        recommendations.push({
            title: '🔄 新しい機会を探索',
            description: '強みを活かせる別の副業やビジネスモデルを検討し始めましょう。'
        });

        if (scores.skillDevelopment >= 5) {
            recommendations.push({
                title: '🎓 スキルの転用',
                description: '身につけたスキルを別の分野で活かす方法を考えましょう。'
            });
        }
    }

    return recommendations;
}

/**
 * レーダーチャートを表示
 */
function displayRadarChart(scores) {
    const ctx = document.getElementById('radarChart');

    if (radarChart) {
        radarChart.destroy();
    }

    const checkChart = setInterval(() => {
        if (typeof Chart !== 'undefined') {
            clearInterval(checkChart);

            const labels = EVALUATION_ITEMS.map(item => item.name);
            const data = EVALUATION_ITEMS.map(item => scores[item.id]);

            radarChart = new Chart(ctx, {
                type: 'radar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: '現在のスコア',
                        data: data,
                        backgroundColor: 'rgba(102, 126, 234, 0.2)',
                        borderColor: 'rgba(102, 126, 234, 1)',
                        borderWidth: 2,
                        pointBackgroundColor: 'rgba(102, 126, 234, 1)',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: 'rgba(102, 126, 234, 1)'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    scales: {
                        r: {
                            beginAtZero: true,
                            max: 10,
                            ticks: {
                                stepSize: 2
                            },
                            pointLabels: {
                                font: {
                                    size: 12
                                }
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
        }
    }, 100);
}

/**
 * 履歴に保存
 */
function saveToHistory() {
    const currentHustle = sideHustles[currentHustleIndex];

    const historyEntry = {
        id: Date.now(),
        hustleId: currentHustle.id,
        hustleName: currentHustle.name,
        date: new Date().toISOString(),
        totalScore: currentHustle.totalScore,
        scores: { ...currentHustle.scores },
        basicInfo: { ...currentHustle.basicInfo }
    };

    historyData.push(historyEntry);
    saveToLocalStorage();

    alert('✅ 診断結果を履歴に保存しました！');
}

/**
 * 履歴表示
 */
function showHistoryView() {
    saveCurrentHustle();

    document.querySelector('.evaluation-section').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'none';
    document.getElementById('comparisonSection').style.display = 'none';
    document.getElementById('historySection').style.display = 'block';

    updateHistoryFilter();
    renderHistoryList();
    displayTimelineChart();
}

/**
 * 履歴表示を閉じる
 */
function hideHistoryView() {
    document.getElementById('historySection').style.display = 'none';
    document.querySelector('.evaluation-section').style.display = 'block';
}

/**
 * 履歴フィルターを更新
 */
function updateHistoryFilter() {
    const filterSelect = document.getElementById('historyHustleFilter');
    filterSelect.innerHTML = '<option value="all">すべて</option>';

    sideHustles.forEach((hustle, index) => {
        const option = document.createElement('option');
        option.value = hustle.id;
        option.textContent = hustle.name;
        filterSelect.appendChild(option);
    });
}

/**
 * 履歴フィルター
 */
function filterHistory() {
    renderHistoryList();
    displayTimelineChart();
}

/**
 * 履歴一覧をレンダリング
 */
function renderHistoryList() {
    const filterValue = document.getElementById('historyHustleFilter').value;
    const filteredHistory = filterValue === 'all'
        ? historyData
        : historyData.filter(h => h.hustleId == filterValue);

    const historyItems = document.getElementById('historyItems');
    historyItems.innerHTML = '';

    if (filteredHistory.length === 0) {
        historyItems.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 40px;">履歴がありません</p>';
        return;
    }

    // 日付でソート（新しい順）
    filteredHistory.sort((a, b) => new Date(b.date) - new Date(a.date));

    filteredHistory.forEach((entry, index) => {
        const item = document.createElement('div');
        item.className = 'history-item';

        const date = new Date(entry.date);
        const dateStr = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;

        // 前回との差分を計算
        let changeHtml = '';
        if (index < filteredHistory.length - 1) {
            const prevScore = filteredHistory[index + 1].totalScore;
            const change = entry.totalScore - prevScore;
            if (change > 0) {
                changeHtml = `<div class="history-item-change change-positive">▲ +${change}点</div>`;
            } else if (change < 0) {
                changeHtml = `<div class="history-item-change change-negative">▼ ${change}点</div>`;
            }
        }

        item.innerHTML = `
            <div class="history-item-header">
                <div>
                    <div class="history-item-title">${entry.hustleName}</div>
                    <div class="history-item-date">${dateStr}</div>
                </div>
                <div style="text-align: right;">
                    <div class="history-item-score">${entry.totalScore}</div>
                    ${changeHtml}
                </div>
            </div>
        `;

        historyItems.appendChild(item);
    });
}

/**
 * 時系列チャートを表示
 */
function displayTimelineChart() {
    const ctx = document.getElementById('timelineChart');

    if (timelineChart) {
        timelineChart.destroy();
    }

    const checkChart = setInterval(() => {
        if (typeof Chart !== 'undefined') {
            clearInterval(checkChart);

            const filterValue = document.getElementById('historyHustleFilter').value;
            const filteredHistory = filterValue === 'all'
                ? historyData
                : historyData.filter(h => h.hustleId == filterValue);

            if (filteredHistory.length === 0) {
                return;
            }

            // 日付でソート（古い順）
            filteredHistory.sort((a, b) => new Date(a.date) - new Date(b.date));

            const labels = filteredHistory.map(entry => {
                const date = new Date(entry.date);
                return `${date.getMonth() + 1}/${date.getDate()}`;
            });

            const data = filteredHistory.map(entry => entry.totalScore);

            timelineChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'スコア推移',
                        data: data,
                        borderColor: 'rgba(102, 126, 234, 1)',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        fill: true,
                        tension: 0.4,
                        pointRadius: 5,
                        pointHoverRadius: 7
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                stepSize: 20
                            }
                        }
                    }
                }
            });
        }
    }, 100);
}

/**
 * 比較表示
 */
function showComparisonView() {
    saveCurrentHustle();

    if (sideHustles.length < 2) {
        alert('⚠️ 比較するには2つ以上の副業が必要です');
        return;
    }

    document.querySelector('.evaluation-section').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'none';
    document.getElementById('historySection').style.display = 'none';
    document.getElementById('comparisonSection').style.display = 'block';

    updateComparisonSelectors();
}

/**
 * 比較表示を閉じる
 */
function hideComparisonView() {
    document.getElementById('comparisonSection').style.display = 'none';
    document.querySelector('.evaluation-section').style.display = 'block';
}

/**
 * 比較セレクターを更新
 */
function updateComparisonSelectors() {
    const selects = [document.getElementById('compareHustle1'), document.getElementById('compareHustle2')];

    selects.forEach(select => {
        select.innerHTML = '<option value="">選択してください</option>';
        sideHustles.forEach((hustle, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = hustle.name;
            select.appendChild(option);
        });
    });

    // デフォルトで最初の2つを選択
    if (sideHustles.length >= 2) {
        selects[0].value = 0;
        selects[1].value = 1;
        updateComparison();
    }
}

/**
 * 比較を更新
 */
function updateComparison() {
    const index1 = document.getElementById('compareHustle1').value;
    const index2 = document.getElementById('compareHustle2').value;

    if (index1 === '' || index2 === '') {
        return;
    }

    const hustle1 = sideHustles[index1];
    const hustle2 = sideHustles[index2];

    displayComparisonCharts(hustle1, hustle2);
    displayComparisonTable(hustle1, hustle2);
    displayComparisonRecommendation(hustle1, hustle2);
}

/**
 * 比較チャートを表示
 */
function displayComparisonCharts(hustle1, hustle2) {
    const radarCtx = document.getElementById('comparisonRadarChart');
    const barCtx = document.getElementById('comparisonBarChart');

    if (comparisonRadarChart) comparisonRadarChart.destroy();
    if (comparisonBarChart) comparisonBarChart.destroy();

    const checkChart = setInterval(() => {
        if (typeof Chart !== 'undefined') {
            clearInterval(checkChart);

            const labels = EVALUATION_ITEMS.map(item => item.name);
            const data1 = EVALUATION_ITEMS.map(item => hustle1.scores[item.id] || 5);
            const data2 = EVALUATION_ITEMS.map(item => hustle2.scores[item.id] || 5);

            // レーダーチャート
            comparisonRadarChart = new Chart(radarCtx, {
                type: 'radar',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: hustle1.name,
                            data: data1,
                            backgroundColor: 'rgba(102, 126, 234, 0.2)',
                            borderColor: 'rgba(102, 126, 234, 1)',
                            borderWidth: 2
                        },
                        {
                            label: hustle2.name,
                            data: data2,
                            backgroundColor: 'rgba(239, 68, 68, 0.2)',
                            borderColor: 'rgba(239, 68, 68, 1)',
                            borderWidth: 2
                        }
                    ]
                },
                options: {
                    responsive: true,
                    scales: {
                        r: {
                            beginAtZero: true,
                            max: 10
                        }
                    }
                }
            });

            // バーチャート
            comparisonBarChart = new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: hustle1.name,
                            data: data1,
                            backgroundColor: 'rgba(102, 126, 234, 0.7)'
                        },
                        {
                            label: hustle2.name,
                            data: data2,
                            backgroundColor: 'rgba(239, 68, 68, 0.7)'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 10
                        }
                    }
                }
            });
        }
    }, 100);
}

/**
 * 比較テーブルを表示
 */
function displayComparisonTable(hustle1, hustle2) {
    const container = document.getElementById('comparisonTable');
    container.className = 'comparison-table';

    let html = '<table><thead><tr><th>項目</th><th>' + hustle1.name + '</th><th>' + hustle2.name + '</th></tr></thead><tbody>';

    // 総合スコア
    html += `<tr>
        <td><strong>総合スコア</strong></td>
        <td class="${hustle1.totalScore > hustle2.totalScore ? 'winner' : ''}">${hustle1.totalScore || '-'}</td>
        <td class="${hustle2.totalScore > hustle1.totalScore ? 'winner' : ''}">${hustle2.totalScore || '-'}</td>
    </tr>`;

    // 各評価項目
    EVALUATION_ITEMS.forEach(item => {
        const score1 = hustle1.scores[item.id] || 0;
        const score2 = hustle2.scores[item.id] || 0;
        html += `<tr>
            <td>${item.name}</td>
            <td class="${score1 > score2 ? 'winner' : ''}">${score1}</td>
            <td class="${score2 > score1 ? 'winner' : ''}">${score2}</td>
        </tr>`;
    });

    // 財務情報
    if (hustle1.basicInfo && hustle2.basicInfo) {
        const revenue1 = (hustle1.basicInfo.monthlyRevenue || 0) - (hustle1.basicInfo.monthlyExpense || 0);
        const revenue2 = (hustle2.basicInfo.monthlyRevenue || 0) - (hustle2.basicInfo.monthlyExpense || 0);

        html += `<tr>
            <td><strong>実質利益/月</strong></td>
            <td class="${revenue1 > revenue2 ? 'winner' : ''}">¥${revenue1.toLocaleString()}</td>
            <td class="${revenue2 > revenue1 ? 'winner' : ''}">¥${revenue2.toLocaleString()}</td>
        </tr>`;

        const hours1 = hustle1.basicInfo.monthlyHours || 1;
        const hours2 = hustle2.basicInfo.monthlyHours || 1;
        const hourly1 = revenue1 / hours1;
        const hourly2 = revenue2 / hours2;

        html += `<tr>
            <td><strong>時給換算</strong></td>
            <td class="${hourly1 > hourly2 ? 'winner' : ''}">¥${Math.round(hourly1).toLocaleString()}</td>
            <td class="${hourly2 > hourly1 ? 'winner' : ''}">¥${Math.round(hourly2).toLocaleString()}</td>
        </tr>`;
    }

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * 比較の推奨事項を表示
 */
function displayComparisonRecommendation(hustle1, hustle2) {
    const container = document.getElementById('comparisonRecommendation');

    const score1 = hustle1.totalScore || 0;
    const score2 = hustle2.totalScore || 0;

    let recommendation = '';

    if (Math.abs(score1 - score2) < 10) {
        recommendation = `
            <h4>📊 総合評価</h4>
            <p>両方の副業はほぼ同じスコアです。それぞれの強みを活かして並行して進めることをお勧めします。</p>
        `;
    } else if (score1 > score2) {
        recommendation = `
            <h4>💡 推奨</h4>
            <p><strong>${hustle1.name}</strong>に注力することをお勧めします（スコア差: ${score1 - score2}点）。</p>
            <p>${hustle2.name}は、スコアを改善するか、リソースを${hustle1.name}に移行することを検討しましょう。</p>
        `;
    } else {
        recommendation = `
            <h4>💡 推奨</h4>
            <p><strong>${hustle2.name}</strong>に注力することをお勧めします（スコア差: ${score2 - score1}点）。</p>
            <p>${hustle1.name}は、スコアを改善するか、リソースを${hustle2.name}に移行することを検討しましょう。</p>
        `;
    }

    container.innerHTML = recommendation;
}

/**
 * フォームをリセット
 */
function resetForm() {
    EVALUATION_ITEMS.forEach(item => {
        const slider = document.getElementById(item.id);
        const valueDisplay = document.getElementById(`${item.id}-value`);
        slider.value = 5;
        valueDisplay.textContent = 5;
        updateSliderColor(slider, 5);
    });

    document.getElementById('resultsSection').style.display = 'none';

    document.querySelector('.evaluation-section').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}
