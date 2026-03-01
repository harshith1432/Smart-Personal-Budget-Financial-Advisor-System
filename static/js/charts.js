let categoryChartInstance = null;
let trendChartInstance = null;

async function loadCharts() {
    try {
        const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };

        // Fetch Chart Data
        const [catRes, trendRes] = await Promise.all([
            axios.get('/analytics/category_chart', { headers }),
            axios.get('/analytics/monthly_trend', { headers })
        ]);

        renderCategoryChart(catRes.data.labels, catRes.data.data);
        renderTrendChart(trendRes.data.labels, trendRes.data.data);

    } catch (error) {
        console.error("Error loading charts:", error);
    }
}

function renderCategoryChart(labels, data) {
    const ctx = document.getElementById('categoryChart').getContext('2d');

    if (categoryChartInstance) {
        categoryChartInstance.destroy();
    }

    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#e2e8f0' : '#475569';

    categoryChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels.length ? labels : ['No Data'],
            datasets: [{
                data: data.length ? data : [1],
                backgroundColor: data.length ? [
                    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'
                ] : ['#cbd5e1'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: textColor, padding: 20 }
                }
            },
            cutout: '70%'
        }
    });
}

function renderTrendChart(labels, data) {
    const ctx = document.getElementById('trendChart').getContext('2d');

    if (trendChartInstance) {
        trendChartInstance.destroy();
    }

    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#e2e8f0' : '#475569';
    const gridColor = isDark ? '#334155' : '#e2e8f0';

    trendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels.length ? labels : ['M1', 'M2', 'M3'],
            datasets: [{
                label: 'Monthly Expenses',
                data: data.length ? data : [0, 0, 0],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                pointBackgroundColor: '#3b82f6',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: textColor }
                },
                y: {
                    grid: { color: gridColor, drawBorder: false },
                    ticks: { color: textColor, callback: (value) => '₹' + value }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index',
            },
        }
    });
}
