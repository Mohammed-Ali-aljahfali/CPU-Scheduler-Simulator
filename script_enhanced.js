// ===== Global Variables =====
let processes = [];
let results = [];
let ganttChart = [];
let currentAlgorithm = '';
let isAnimating = false;
let ganttZoom = 1;
let currentTheme = 'light';
let currentColorScheme = 'default';

// ===== Algorithm Information =====
const algorithmInfo = {
    fcfs: {
        title: 'First Come First Served (FCFS)',
        description: 'خوارزمية بسيطة تقوم بتنفيذ العمليات حسب ترتيب وصولها. العملية التي تصل أولاً يتم تنفيذها أولاً.',
        complexity: 'O(n)',
        type: 'غير استباقية',
        preemptive: false
    },
    sjf: {
        title: 'Shortest Job First (SJF)',
        description: 'تختار العملية ذات أقصر وقت تنفيذ من بين العمليات المتاحة. تقلل من متوسط وقت الانتظار.',
        complexity: 'O(n²)',
        type: 'غير استباقية',
        preemptive: false
    },
    srtf: {
        title: 'Shortest Remaining Time First (SRTF)',
        description: 'النسخة الاستباقية من SJF. تتحقق باستمرار من وجود عملية بوقت تنفيذ أقل من العملية الحالية.',
        complexity: 'O(n²)',
        type: 'استباقية',
        preemptive: true
    },
    rr: {
        title: 'Round Robin (RR)',
        description: 'تعطي كل عملية فترة زمنية محددة (كوانتم) للتنفيذ، ثم تنتقل للعملية التالية في دورة دائرية.',
        complexity: 'O(n)',
        type: 'استباقية',
        preemptive: true
    },
    priority: {
        title: 'Priority Scheduling',
        description: 'تختار العملية ذات الأولوية الأعلى للتنفيذ. يمكن أن تكون استباقية أو غير استباقية.',
        complexity: 'O(n²)',
        type: 'قابلة للتخصيص',
        preemptive: 'configurable'
    },
    multilevel: {
        title: 'Multilevel Queue',
        description: 'تقسم العمليات إلى طوابير متعددة حسب الأولوية أو النوع، كل طابور له خوارزمية جدولة منفصلة.',
        complexity: 'O(n)',
        type: 'متقدمة',
        preemptive: true
    }
};

// ===== Color Schemes =====
const colorSchemes = {
    default: {
        name: 'الافتراضي',
        colors: ['#43A047', '#1E88E5', '#AB47BC', '#FFEB3B', '#EF5350', '#FF9800', '#9C27B0', '#607D8B', '#795548', '#E91E63']
    },
    warm: {
        name: 'دافئ',
        colors: ['#FF6B6B', '#FF8E53', '#FF6B9D', '#C44569', '#F8B500', '#FF7675', '#FDCB6E', '#E17055', '#D63031', '#A29BFE']
    },
    cool: {
        name: 'بارد',
        colors: ['#0984e3', '#74b9ff', '#00b894', '#00cec9', '#6c5ce7', '#a29bfe', '#fd79a8', '#fdcb6e', '#e17055', '#636e72']
    },
    nature: {
        name: 'طبيعي',
        colors: ['#2d3436', '#636e72', '#00b894', '#00cec9', '#55a3ff', '#fd79a8', '#fdcb6e', '#e17055', '#a29bfe', '#6c5ce7']
    },
    vibrant: {
        name: 'نابض',
        colors: ['#e84393', '#fd79a8', '#fdcb6e', '#e17055', '#00b894', '#00cec9', '#74b9ff', '#0984e3', '#a29bfe', '#6c5ce7']
    }
};

// ===== Process Colors =====
let processColors = colorSchemes.default.colors;

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Hide loading screen with animation
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.classList.add('hidden');
    }, 2000);

    // Initialize navigation
    initializeNavigation();
    
    // Initialize theme toggle
    initializeThemeToggle();
    
    // Initialize color scheme controls
    initializeColorSchemeControls();
    
    // Show home section by default
    showSection('home');
    
    // Add event listeners
    addEventListeners();
    
    // Add smooth scrolling and animations
    addScrollAnimations();
}

function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            showSection(section);
            
            // Update active nav link with animation
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Add ripple effect
            addRippleEffect(link, e);
        });
    });
}

function initializeThemeToggle() {
    const themeToggle = document.querySelector('.theme-toggle');
    themeToggle.addEventListener('click', () => {
        const body = document.body;
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        body.setAttribute('data-theme', currentTheme);
        
        const icon = themeToggle.querySelector('i');
        icon.className = currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        
        // Add rotation animation
        icon.style.transform = 'rotate(360deg)';
        setTimeout(() => {
            icon.style.transform = 'rotate(0deg)';
        }, 300);
    });
}

function initializeColorSchemeControls() {
    // Create color scheme selector
    const colorSchemeHTML = `
        <div class="color-scheme-controls">
            <h5><i class="fas fa-palette"></i> نظام الألوان:</h5>
            <div class="color-scheme-buttons">
                ${Object.keys(colorSchemes).map(scheme => `
                    <button class="color-scheme-btn ${scheme === 'default' ? 'active' : ''}" 
                            data-scheme="${scheme}" title="${colorSchemes[scheme].name}">
                        <div class="color-preview">
                            ${colorSchemes[scheme].colors.slice(0, 3).map(color => 
                                `<div class="color-dot" style="background: ${color}"></div>`
                            ).join('')}
                        </div>
                        <span>${colorSchemes[scheme].name}</span>
                    </button>
                `).join('')}
            </div>
        </div>
    `;
    
    // Add to config panel
    const configCard = document.querySelector('.config-card');
    if (configCard) {
        configCard.insertAdjacentHTML('beforeend', colorSchemeHTML);
        
        // Add event listeners
        document.querySelectorAll('.color-scheme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const scheme = btn.getAttribute('data-scheme');
                changeColorScheme(scheme);
                
                // Update active button
                document.querySelectorAll('.color-scheme-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }
}

function changeColorScheme(scheme) {
    currentColorScheme = scheme;
    processColors = colorSchemes[scheme].colors;
    
    // Update CSS custom properties
    const root = document.documentElement;
    processColors.forEach((color, index) => {
        root.style.setProperty(`--process-color-${index + 1}`, color);
    });
    
    // Re-render gantt chart if exists
    if (ganttChart.length > 0) {
        renderGanttChart();
    }
    
    // Add visual feedback
    showNotification(`تم تغيير نظام الألوان إلى: ${colorSchemes[scheme].name}`, 'success');
}

function addRippleEffect(element, event) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    `;
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

function addScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.algorithm-card, .config-card, .feature-item').forEach(el => {
        observer.observe(el);
    });
}

function showSection(sectionId) {
    // Hide all sections with fade effect
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section with animation
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        setTimeout(() => {
            targetSection.classList.add('active');
            targetSection.classList.add('slide-up');
        }, 100);
    }
}

function addEventListeners() {
    // Algorithm cards click events
    const algorithmCards = document.querySelectorAll('.algorithm-card');
    algorithmCards.forEach(card => {
        card.addEventListener('click', () => {
            const algorithm = card.getAttribute('data-algorithm');
            document.getElementById('algorithm').value = algorithm;
            updateAlgorithmInfo();
            showSection('simulator');
            
            // Add selection animation
            algorithmCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
        });
        
        // Add hover effects
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            if (!card.classList.contains('selected')) {
                card.style.transform = 'translateY(0) scale(1)';
            }
        });
    });
    
    // Add input validation
    document.addEventListener('input', (e) => {
        if (e.target.type === 'number') {
            validateNumberInput(e.target);
        }
    });
}

function validateNumberInput(input) {
    const value = parseInt(input.value);
    const min = parseInt(input.min) || 0;
    const max = parseInt(input.max) || Infinity;
    
    if (value < min) {
        input.value = min;
        showNotification(`القيمة يجب أن تكون أكبر من أو تساوي ${min}`, 'warning');
    } else if (value > max) {
        input.value = max;
        showNotification(`القيمة يجب أن تكون أقل من أو تساوي ${max}`, 'warning');
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ===== Algorithm Configuration =====
function updateAlgorithmInfo() {
    const algorithmSelect = document.getElementById('algorithm');
    const selectedAlgorithm = algorithmSelect.value;
    const infoDiv = document.getElementById('algorithm-info');
    const preemptiveOption = document.getElementById('preemptive-option');
    const quantumInput = document.getElementById('quantum-input');
    const multilevelConfig = document.getElementById('multilevel-config');
    
    if (selectedAlgorithm && algorithmInfo[selectedAlgorithm]) {
        const info = algorithmInfo[selectedAlgorithm];
        
        // Show algorithm info with animation
        document.getElementById('algo-title').textContent = info.title;
        document.getElementById('algo-description').textContent = info.description;
        document.getElementById('algo-complexity').textContent = info.complexity;
        document.getElementById('algo-type').textContent = info.type;
        
        infoDiv.style.display = 'block';
        infoDiv.classList.add('slide-up');
        
        // Show/hide preemptive option
        if (info.preemptive === 'configurable') {
            preemptiveOption.style.display = 'block';
        } else {
            preemptiveOption.style.display = 'none';
        }
        
        // Show/hide quantum input for Round Robin
        if (selectedAlgorithm === 'rr') {
            quantumInput.style.display = 'block';
        } else {
            quantumInput.style.display = 'none';
        }
        
        // Show/hide multilevel configuration
        if (selectedAlgorithm === 'multilevel') {
            multilevelConfig.style.display = 'block';
            generateQueueConfig();
        } else {
            multilevelConfig.style.display = 'none';
        }
        
        currentAlgorithm = selectedAlgorithm;
    } else {
        infoDiv.style.display = 'none';
        preemptiveOption.style.display = 'none';
        quantumInput.style.display = 'none';
        multilevelConfig.style.display = 'none';
    }
}

function generateQueueConfig() {
    const queueCount = parseInt(document.getElementById('queueCount').value) || 3;
    const container = document.getElementById('queue-algorithms');
    
    container.innerHTML = '';
    
    for (let i = 0; i < queueCount; i++) {
        const queueDiv = document.createElement('div');
        queueDiv.className = 'form-group';
        queueDiv.innerHTML = `
            <label for="queue${i}">
                <i class="fas fa-layer-group"></i>
                خوارزمية الطابور ${i + 1}:
            </label>
            <select id="queue${i}" name="queue${i}">
                <option value="fcfs">FCFS</option>
                <option value="sjf">SJF</option>
                <option value="rr">Round Robin</option>
                <option value="priority">Priority</option>
            </select>
        `;
        container.appendChild(queueDiv);
    }
}

// ===== Process Table Generation =====
function generateProcessTable() {
    const processCount = parseInt(document.getElementById('processCount').value);
    const algorithm = document.getElementById('algorithm').value;
    
    if (!algorithm) {
        showError('يرجى اختيار خوارزمية أولاً');
        return;
    }
    
    if (processCount < 1 || processCount > 15) {
        showError('عدد العمليات يجب أن يكون بين 1 و 15');
        return;
    }
    
    const container = document.getElementById('processes-table-container');
    const processesInput = document.getElementById('processes-input');
    
    // Create table with enhanced styling
    let tableHTML = `
        <div class="table-container">
            <table class="process-table">
                <thead>
                    <tr>
                        <th><i class="fas fa-microchip"></i> العملية</th>
                        <th><i class="fas fa-clock"></i> وقت الوصول</th>
                        <th><i class="fas fa-hourglass-half"></i> وقت التنفيذ</th>
    `;
    
    if (algorithm === 'priority' || algorithm === 'multilevel') {
        tableHTML += '<th><i class="fas fa-star"></i> الأولوية</th>';
    }
    
    if (algorithm === 'multilevel') {
        tableHTML += '<th><i class="fas fa-layer-group"></i> رقم الطابور</th>';
    }
    
    tableHTML += `
                    </tr>
                </thead>
                <tbody>
    `;
    
    for (let i = 0; i < processCount; i++) {
        const colorIndex = i % processColors.length;
        tableHTML += `
            <tr>
                <td>
                    <div class="process-name" style="color: ${processColors[colorIndex]}">
                        <i class="fas fa-circle" style="color: ${processColors[colorIndex]}"></i>
                        P${i + 1}
                    </div>
                </td>
                <td><input type="number" id="arrival${i}" min="0" value="0" placeholder="0" class="form-input"></td>
                <td><input type="number" id="burst${i}" min="1" value="1" placeholder="1" class="form-input"></td>
        `;
        
        if (algorithm === 'priority' || algorithm === 'multilevel') {
            tableHTML += `<td><input type="number" id="priority${i}" min="1" value="1" placeholder="1" class="form-input"></td>`;
        }
        
        if (algorithm === 'multilevel') {
            const queueCount = parseInt(document.getElementById('queueCount').value) || 3;
            tableHTML += `
                <td>
                    <select id="queue${i}" class="form-select">
            `;
            for (let j = 0; j < queueCount; j++) {
                tableHTML += `<option value="${j}">طابور ${j + 1}</option>`;
            }
            tableHTML += `
                    </select>
                </td>
            `;
        }
        
        tableHTML += '</tr>';
    }
    
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    
    container.innerHTML = tableHTML;
    processesInput.style.display = 'block';
    processesInput.classList.add('slide-up');
    
    // Scroll to the table smoothly
    setTimeout(() => {
        processesInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
}

function generateRandomData() {
    const processCount = parseInt(document.getElementById('processCount').value);
    
    for (let i = 0; i < processCount; i++) {
        const arrivalInput = document.getElementById(`arrival${i}`);
        const burstInput = document.getElementById(`burst${i}`);
        const priorityInput = document.getElementById(`priority${i}`);
        
        if (arrivalInput) arrivalInput.value = Math.floor(Math.random() * 10);
        if (burstInput) burstInput.value = Math.floor(Math.random() * 10) + 1;
        if (priorityInput) priorityInput.value = Math.floor(Math.random() * 5) + 1;
    }
    
    showNotification('تم إنشاء بيانات عشوائية بنجاح', 'success');
}

function showError(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
    
    setTimeout(() => {
        errorDiv.classList.remove('show');
    }, 5000);
}

function hideError() {
    const errorDiv = document.getElementById('error-message');
    errorDiv.classList.remove('show');
}

// ===== Enhanced Gantt Chart =====
function renderGanttChart() {
    const container = document.getElementById('gantt-container');
    if (!container || ganttChart.length === 0) return;
    
    container.innerHTML = '';
    
    // Calculate total time
    const totalTime = Math.max(...ganttChart.map(item => item.endTime));
    const timeUnits = Array.from({length: totalTime + 1}, (_, i) => i);
    
    // Create timeline
    const timeline = document.createElement('div');
    timeline.className = 'gantt-timeline';
    
    timeUnits.forEach(time => {
        const timeUnit = document.createElement('div');
        timeUnit.className = 'gantt-time-unit';
        timeUnit.textContent = time;
        timeUnit.style.minWidth = `${50 * ganttZoom}px`;
        timeline.appendChild(timeUnit);
    });
    
    container.appendChild(timeline);
    
    // Group processes
    const processGroups = {};
    ganttChart.forEach(item => {
        if (!processGroups[item.process]) {
            processGroups[item.process] = [];
        }
        processGroups[item.process].push(item);
    });
    
    // Create process rows
    Object.keys(processGroups).sort().forEach(processName => {
        const processRow = document.createElement('div');
        processRow.className = 'gantt-process';
        
        // Process label
        const label = document.createElement('div');
        label.className = 'gantt-process-label';
        label.textContent = processName;
        
        const processIndex = parseInt(processName.replace('P', '')) - 1;
        const colorIndex = processIndex % processColors.length;
        label.style.borderColor = processColors[colorIndex];
        
        processRow.appendChild(label);
        
        // Process timeline
        const processTimeline = document.createElement('div');
        processTimeline.className = 'gantt-process-timeline';
        processTimeline.style.display = 'flex';
        processTimeline.style.position = 'relative';
        processTimeline.style.width = `${(totalTime + 1) * 50 * ganttZoom}px`;
        processTimeline.style.height = '50px';
        
        // Create time slots
        for (let time = 0; time <= totalTime; time++) {
            const slot = document.createElement('div');
            slot.className = 'gantt-time-slot';
            slot.style.width = `${50 * ganttZoom}px`;
            slot.style.height = '50px';
            slot.style.border = '1px solid var(--light-gray)';
            slot.style.position = 'absolute';
            slot.style.left = `${time * 50 * ganttZoom}px`;
            processTimeline.appendChild(slot);
        }
        
        // Add process bars
        processGroups[processName].forEach(item => {
            const bar = document.createElement('div');
            bar.className = 'gantt-process-bar';
            bar.textContent = `${processName} (${item.endTime - item.startTime})`;
            
            const width = (item.endTime - item.startTime) * 50 * ganttZoom;
            const left = item.startTime * 50 * ganttZoom;
            
            bar.style.width = `${width}px`;
            bar.style.left = `${left}px`;
            bar.style.position = 'absolute';
            bar.style.top = '5px';
            bar.style.height = '40px';
            bar.style.background = processColors[colorIndex];
            bar.style.zIndex = '5';
            
            // Add tooltip
            bar.addEventListener('mouseenter', (e) => {
                showGanttTooltip(e, item);
            });
            
            bar.addEventListener('mouseleave', () => {
                hideGanttTooltip();
            });
            
            processTimeline.appendChild(bar);
        });
        
        processRow.appendChild(processTimeline);
        container.appendChild(processRow);
    });
    
    // Add time labels at bottom
    const timeLabels = document.createElement('div');
    timeLabels.className = 'gantt-time-labels';
    
    timeUnits.forEach(time => {
        const label = document.createElement('div');
        label.className = 'gantt-time-label';
        label.textContent = time;
        label.style.minWidth = `${50 * ganttZoom}px`;
        timeLabels.appendChild(label);
    });
    
    container.appendChild(timeLabels);
}

function showGanttTooltip(event, item) {
    const tooltip = document.getElementById('gantt-tooltip');
    tooltip.innerHTML = `
        <strong>${item.process}</strong><br>
        البداية: ${item.startTime}<br>
        النهاية: ${item.endTime}<br>
        المدة: ${item.endTime - item.startTime}
    `;
    
    tooltip.style.left = `${event.pageX + 10}px`;
    tooltip.style.top = `${event.pageY - 10}px`;
    tooltip.classList.add('show');
}

function hideGanttTooltip() {
    const tooltip = document.getElementById('gantt-tooltip');
    tooltip.classList.remove('show');
}

function zoomGantt(direction) {
    if (direction === 'in' && ganttZoom < 3) {
        ganttZoom += 0.2;
    } else if (direction === 'out' && ganttZoom > 0.5) {
        ganttZoom -= 0.2;
    }
    
    renderGanttChart();
    showNotification(`تم ${direction === 'in' ? 'تكبير' : 'تصغير'} المخطط`, 'info');
}

function resetGanttZoom() {
    ganttZoom = 1;
    renderGanttChart();
    showNotification('تم إعادة تعيين حجم المخطط', 'info');
}

function animateGantt() {
    if (isAnimating) return;
    
    isAnimating = true;
    const bars = document.querySelectorAll('.gantt-process-bar');
    
    bars.forEach((bar, index) => {
        bar.style.opacity = '0';
        bar.style.transform = 'scaleX(0)';
        bar.style.transformOrigin = 'left';
        
        setTimeout(() => {
            bar.style.transition = 'all 0.5s ease-out';
            bar.style.opacity = '1';
            bar.style.transform = 'scaleX(1)';
        }, index * 200);
    });
    
    setTimeout(() => {
        isAnimating = false;
        bars.forEach(bar => {
            bar.style.transition = '';
        });
    }, bars.length * 200 + 500);
}

// ===== Simulation Functions =====
function simulate() {
    hideError();
    
    if (!validateInputs()) {
        return;
    }
    
    collectProcessData();
    
    switch (currentAlgorithm) {
        case 'fcfs':
            simulateFCFS();
            break;
        case 'sjf':
            simulateSJF();
            break;
        case 'srtf':
            simulateSRTF();
            break;
        case 'rr':
            simulateRR();
            break;
        case 'priority':
            simulatePriority();
            break;
        case 'multilevel':
            simulateMultilevel();
            break;
        default:
            showError('خوارزمية غير مدعومة');
            return;
    }
    
    displayResults();
    showNotification('تم تنفيذ المحاكاة بنجاح', 'success');
}

function validateInputs() {
    const processCount = parseInt(document.getElementById('processCount').value);
    
    for (let i = 0; i < processCount; i++) {
        const arrival = document.getElementById(`arrival${i}`);
        const burst = document.getElementById(`burst${i}`);
        
        if (!arrival || !burst || arrival.value === '' || burst.value === '') {
            showError(`يرجى إدخال جميع البيانات للعملية P${i + 1}`);
            return false;
        }
        
        if (parseInt(burst.value) <= 0) {
            showError(`وقت التنفيذ للعملية P${i + 1} يجب أن يكون أكبر من صفر`);
            return false;
        }
    }
    
    if (currentAlgorithm === 'rr') {
        const quantum = document.getElementById('quantum');
        if (!quantum || quantum.value === '' || parseInt(quantum.value) <= 0) {
            showError('يرجى إدخال قيمة صحيحة لزمن الكوانتم');
            return false;
        }
    }
    
    return true;
}

function collectProcessData() {
    processes = [];
    const processCount = parseInt(document.getElementById('processCount').value);
    
    for (let i = 0; i < processCount; i++) {
        const process = {
            id: `P${i + 1}`,
            arrivalTime: parseInt(document.getElementById(`arrival${i}`).value),
            burstTime: parseInt(document.getElementById(`burst${i}`).value),
            remainingTime: parseInt(document.getElementById(`burst${i}`).value),
            priority: 0,
            queueLevel: 0
        };
        
        if (currentAlgorithm === 'priority' || currentAlgorithm === 'multilevel') {
            const priorityInput = document.getElementById(`priority${i}`);
            if (priorityInput) {
                process.priority = parseInt(priorityInput.value);
            }
        }
        
        if (currentAlgorithm === 'multilevel') {
            const queueInput = document.getElementById(`queue${i}`);
            if (queueInput) {
                process.queueLevel = parseInt(queueInput.value);
            }
        }
        
        processes.push(process);
    }
}

// ===== Algorithm Implementations =====
function simulateFCFS() {
    results = [];
    ganttChart = [];
    
    // Sort by arrival time
    const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    
    let currentTime = 0;
    
    sortedProcesses.forEach(process => {
        const startTime = Math.max(currentTime, process.arrivalTime);
        const endTime = startTime + process.burstTime;
        
        ganttChart.push({
            process: process.id,
            startTime: startTime,
            endTime: endTime
        });
        
        results.push({
            process: process.id,
            arrivalTime: process.arrivalTime,
            burstTime: process.burstTime,
            startTime: startTime,
            endTime: endTime,
            waitingTime: startTime - process.arrivalTime,
            turnaroundTime: endTime - process.arrivalTime
        });
        
        currentTime = endTime;
    });
}

function simulateSJF() {
    results = [];
    ganttChart = [];
    
    const remainingProcesses = [...processes];
    let currentTime = 0;
    
    while (remainingProcesses.length > 0) {
        // Get available processes
        const availableProcesses = remainingProcesses.filter(p => p.arrivalTime <= currentTime);
        
        if (availableProcesses.length === 0) {
            currentTime = Math.min(...remainingProcesses.map(p => p.arrivalTime));
            continue;
        }
        
        // Select shortest job
        const selectedProcess = availableProcesses.reduce((shortest, current) => 
            current.burstTime < shortest.burstTime ? current : shortest
        );
        
        const startTime = currentTime;
        const endTime = startTime + selectedProcess.burstTime;
        
        ganttChart.push({
            process: selectedProcess.id,
            startTime: startTime,
            endTime: endTime
        });
        
        results.push({
            process: selectedProcess.id,
            arrivalTime: selectedProcess.arrivalTime,
            burstTime: selectedProcess.burstTime,
            startTime: startTime,
            endTime: endTime,
            waitingTime: startTime - selectedProcess.arrivalTime,
            turnaroundTime: endTime - selectedProcess.arrivalTime
        });
        
        currentTime = endTime;
        remainingProcesses.splice(remainingProcesses.indexOf(selectedProcess), 1);
    }
}

function simulateSRTF() {
    results = [];
    ganttChart = [];
    
    const processQueue = processes.map(p => ({...p}));
    let currentTime = 0;
    let currentProcess = null;
    const completedProcesses = [];
    
    while (completedProcesses.length < processes.length) {
        // Get available processes
        const availableProcesses = processQueue.filter(p => 
            p.arrivalTime <= currentTime && p.remainingTime > 0
        );
        
        if (availableProcesses.length === 0) {
            currentTime++;
            continue;
        }
        
        // Select process with shortest remaining time
        const selectedProcess = availableProcesses.reduce((shortest, current) => 
            current.remainingTime < shortest.remainingTime ? current : shortest
        );
        
        // Check if we need to switch processes
        if (currentProcess !== selectedProcess) {
            currentProcess = selectedProcess;
        }
        
        // Execute for one time unit
        const startTime = currentTime;
        currentProcess.remainingTime--;
        currentTime++;
        
        // Add to gantt chart (merge consecutive executions)
        const lastEntry = ganttChart[ganttChart.length - 1];
        if (lastEntry && lastEntry.process === currentProcess.id && lastEntry.endTime === startTime) {
            lastEntry.endTime = currentTime;
        } else {
            ganttChart.push({
                process: currentProcess.id,
                startTime: startTime,
                endTime: currentTime
            });
        }
        
        // Check if process is completed
        if (currentProcess.remainingTime === 0) {
            const originalProcess = processes.find(p => p.id === currentProcess.id);
            results.push({
                process: currentProcess.id,
                arrivalTime: originalProcess.arrivalTime,
                burstTime: originalProcess.burstTime,
                startTime: ganttChart.find(g => g.process === currentProcess.id).startTime,
                endTime: currentTime,
                waitingTime: currentTime - originalProcess.arrivalTime - originalProcess.burstTime,
                turnaroundTime: currentTime - originalProcess.arrivalTime
            });
            
            completedProcesses.push(currentProcess);
            currentProcess = null;
        }
    }
}

function simulateRR() {
    results = [];
    ganttChart = [];
    
    const quantum = parseInt(document.getElementById('quantum').value);
    const processQueue = processes.map(p => ({...p}));
    const readyQueue = [];
    let currentTime = 0;
    const completedProcesses = [];
    
    while (completedProcesses.length < processes.length) {
        // Add newly arrived processes to ready queue
        processQueue.forEach(process => {
            if (process.arrivalTime === currentTime && !readyQueue.includes(process)) {
                readyQueue.push(process);
            }
        });
        
        if (readyQueue.length === 0) {
            currentTime++;
            continue;
        }
        
        const currentProcess = readyQueue.shift();
        const executionTime = Math.min(quantum, currentProcess.remainingTime);
        const startTime = currentTime;
        const endTime = startTime + executionTime;
        
        ganttChart.push({
            process: currentProcess.id,
            startTime: startTime,
            endTime: endTime
        });
        
        currentProcess.remainingTime -= executionTime;
        currentTime = endTime;
        
        // Add newly arrived processes during execution
        processQueue.forEach(process => {
            if (process.arrivalTime > startTime && process.arrivalTime <= endTime && 
                !readyQueue.includes(process) && !completedProcesses.includes(process)) {
                readyQueue.push(process);
            }
        });
        
        if (currentProcess.remainingTime === 0) {
            const originalProcess = processes.find(p => p.id === currentProcess.id);
            results.push({
                process: currentProcess.id,
                arrivalTime: originalProcess.arrivalTime,
                burstTime: originalProcess.burstTime,
                startTime: ganttChart.find(g => g.process === currentProcess.id).startTime,
                endTime: currentTime,
                waitingTime: currentTime - originalProcess.arrivalTime - originalProcess.burstTime,
                turnaroundTime: currentTime - originalProcess.arrivalTime
            });
            
            completedProcesses.push(currentProcess);
        } else {
            readyQueue.push(currentProcess);
        }
    }
}

function simulatePriority() {
    results = [];
    ganttChart = [];
    
    const isPreemptive = document.getElementById('preemptive') && document.getElementById('preemptive').checked;
    
    if (isPreemptive) {
        simulatePreemptivePriority();
    } else {
        simulateNonPreemptivePriority();
    }
}

function simulateNonPreemptivePriority() {
    const remainingProcesses = [...processes];
    let currentTime = 0;
    
    while (remainingProcesses.length > 0) {
        const availableProcesses = remainingProcesses.filter(p => p.arrivalTime <= currentTime);
        
        if (availableProcesses.length === 0) {
            currentTime = Math.min(...remainingProcesses.map(p => p.arrivalTime));
            continue;
        }
        
        // Select highest priority (lowest number = highest priority)
        const selectedProcess = availableProcesses.reduce((highest, current) => 
            current.priority < highest.priority ? current : highest
        );
        
        const startTime = currentTime;
        const endTime = startTime + selectedProcess.burstTime;
        
        ganttChart.push({
            process: selectedProcess.id,
            startTime: startTime,
            endTime: endTime
        });
        
        results.push({
            process: selectedProcess.id,
            arrivalTime: selectedProcess.arrivalTime,
            burstTime: selectedProcess.burstTime,
            priority: selectedProcess.priority,
            startTime: startTime,
            endTime: endTime,
            waitingTime: startTime - selectedProcess.arrivalTime,
            turnaroundTime: endTime - selectedProcess.arrivalTime
        });
        
        currentTime = endTime;
        remainingProcesses.splice(remainingProcesses.indexOf(selectedProcess), 1);
    }
}

function simulatePreemptivePriority() {
    const processQueue = processes.map(p => ({...p}));
    let currentTime = 0;
    let currentProcess = null;
    const completedProcesses = [];
    
    while (completedProcesses.length < processes.length) {
        const availableProcesses = processQueue.filter(p => 
            p.arrivalTime <= currentTime && p.remainingTime > 0
        );
        
        if (availableProcesses.length === 0) {
            currentTime++;
            continue;
        }
        
        const selectedProcess = availableProcesses.reduce((highest, current) => 
            current.priority < highest.priority ? current : highest
        );
        
        if (currentProcess !== selectedProcess) {
            currentProcess = selectedProcess;
        }
        
        const startTime = currentTime;
        currentProcess.remainingTime--;
        currentTime++;
        
        const lastEntry = ganttChart[ganttChart.length - 1];
        if (lastEntry && lastEntry.process === currentProcess.id && lastEntry.endTime === startTime) {
            lastEntry.endTime = currentTime;
        } else {
            ganttChart.push({
                process: currentProcess.id,
                startTime: startTime,
                endTime: currentTime
            });
        }
        
        if (currentProcess.remainingTime === 0) {
            const originalProcess = processes.find(p => p.id === currentProcess.id);
            results.push({
                process: currentProcess.id,
                arrivalTime: originalProcess.arrivalTime,
                burstTime: originalProcess.burstTime,
                priority: originalProcess.priority,
                startTime: ganttChart.find(g => g.process === currentProcess.id).startTime,
                endTime: currentTime,
                waitingTime: currentTime - originalProcess.arrivalTime - originalProcess.burstTime,
                turnaroundTime: currentTime - originalProcess.arrivalTime
            });
            
            completedProcesses.push(currentProcess);
            currentProcess = null;
        }
    }
}

function simulateMultilevel() {
    // Simplified multilevel queue implementation
    results = [];
    ganttChart = [];
    
    const queueCount = parseInt(document.getElementById('queueCount').value) || 3;
    const queues = Array.from({length: queueCount}, () => []);
    
    // Distribute processes to queues
    processes.forEach(process => {
        const queueLevel = Math.min(process.queueLevel, queueCount - 1);
        queues[queueLevel].push({...process});
    });
    
    let currentTime = 0;
    const completedProcesses = [];
    
    while (completedProcesses.length < processes.length) {
        let processExecuted = false;
        
        // Check queues in priority order (0 = highest priority)
        for (let queueIndex = 0; queueIndex < queueCount; queueIndex++) {
            const queue = queues[queueIndex];
            const availableProcesses = queue.filter(p => 
                p.arrivalTime <= currentTime && p.remainingTime > 0
            );
            
            if (availableProcesses.length > 0) {
                // Use FCFS within each queue
                const selectedProcess = availableProcesses[0];
                
                const startTime = currentTime;
                const endTime = startTime + selectedProcess.remainingTime;
                
                ganttChart.push({
                    process: selectedProcess.id,
                    startTime: startTime,
                    endTime: endTime
                });
                
                const originalProcess = processes.find(p => p.id === selectedProcess.id);
                results.push({
                    process: selectedProcess.id,
                    arrivalTime: originalProcess.arrivalTime,
                    burstTime: originalProcess.burstTime,
                    queueLevel: originalProcess.queueLevel,
                    startTime: startTime,
                    endTime: endTime,
                    waitingTime: startTime - originalProcess.arrivalTime,
                    turnaroundTime: endTime - originalProcess.arrivalTime
                });
                
                selectedProcess.remainingTime = 0;
                completedProcesses.push(selectedProcess);
                currentTime = endTime;
                processExecuted = true;
                break;
            }
        }
        
        if (!processExecuted) {
            currentTime++;
        }
    }
}

// ===== Results Display =====
function displayResults() {
    const resultsSection = document.getElementById('results');
    resultsSection.style.display = 'block';
    resultsSection.classList.add('fade-in');
    
    displayExecutionSteps();
    renderGanttChart();
    displayResultsTable();
    displayStatistics();
    
    // Scroll to results
    setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
}

function displayExecutionSteps() {
    const stepsContainer = document.getElementById('steps-content');
    stepsContainer.innerHTML = '';
    
    ganttChart.forEach((step, index) => {
        const stepDiv = document.createElement('div');
        stepDiv.className = 'step-item';
        stepDiv.innerHTML = `
            <div class="step-number">${index + 1}</div>
            <div class="step-content">
                <div class="step-title">تنفيذ العملية ${step.process}</div>
                <div class="step-description">
                    من الوقت <span class="time-value">${step.startTime}</span> 
                    إلى الوقت <span class="time-value">${step.endTime}</span>
                    (مدة التنفيذ: <span class="time-value">${step.endTime - step.startTime}</span>)
                </div>
            </div>
        `;
        stepsContainer.appendChild(stepDiv);
    });
}

function displayResultsTable() {
    const tableContainer = document.querySelector('.results-table-section .table-container');
    if (!tableContainer) return;
    
    let tableHTML = `
        <table class="results-table">
            <thead>
                <tr>
                    <th>العملية</th>
                    <th>وقت الوصول</th>
                    <th>وقت التنفيذ</th>
                    <th>وقت البداية</th>
                    <th>وقت الانتهاء</th>
                    <th>وقت الانتظار</th>
                    <th>وقت الاستجابة</th>
    `;
    
    if (currentAlgorithm === 'priority' || currentAlgorithm === 'multilevel') {
        tableHTML += '<th>الأولوية</th>';
    }
    
    if (currentAlgorithm === 'multilevel') {
        tableHTML += '<th>الطابور</th>';
    }
    
    tableHTML += `
                </tr>
            </thead>
            <tbody>
    `;
    
    results.forEach((result, index) => {
        const colorIndex = index % processColors.length;
        tableHTML += `
            <tr>
                <td>
                    <div class="process-name" style="color: ${processColors[colorIndex]}">
                        <i class="fas fa-circle" style="color: ${processColors[colorIndex]}"></i>
                        ${result.process}
                    </div>
                </td>
                <td>${result.arrivalTime}</td>
                <td>${result.burstTime}</td>
                <td>${result.startTime}</td>
                <td>${result.endTime}</td>
                <td>${result.waitingTime}</td>
                <td>${result.turnaroundTime}</td>
        `;
        
        if (result.priority !== undefined) {
            tableHTML += `<td>${result.priority}</td>`;
        }
        
        if (result.queueLevel !== undefined) {
            tableHTML += `<td>طابور ${result.queueLevel + 1}</td>`;
        }
        
        tableHTML += '</tr>';
    });
    
    tableHTML += `
            </tbody>
        </table>
    `;
    
    tableContainer.innerHTML = tableHTML;
}

function displayStatistics() {
    const statsContainer = document.querySelector('.stats-grid');
    if (!statsContainer) return;
    
    const avgWaitingTime = (results.reduce((sum, r) => sum + r.waitingTime, 0) / results.length).toFixed(2);
    const avgTurnaroundTime = (results.reduce((sum, r) => sum + r.turnaroundTime, 0) / results.length).toFixed(2);
    const totalTime = Math.max(...results.map(r => r.endTime));
    const throughput = (results.length / totalTime).toFixed(2);
    
    statsContainer.innerHTML = `
        <div class="stat-card">
            <div class="stat-value">${avgWaitingTime}</div>
            <div class="stat-label">متوسط وقت الانتظار</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${avgTurnaroundTime}</div>
            <div class="stat-label">متوسط وقت الاستجابة</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${totalTime}</div>
            <div class="stat-label">إجمالي وقت التنفيذ</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${throughput}</div>
            <div class="stat-label">معدل الإنتاجية</div>
        </div>
    `;
}

// ===== Utility Functions =====
function resetAll() {
    // Reset form
    document.getElementById('algorithm').value = '';
    document.getElementById('processCount').value = '5';
    document.getElementById('quantum').value = '2';
    document.getElementById('contextSwitch').value = '0';
    
    // Hide sections
    document.getElementById('algorithm-info').style.display = 'none';
    document.getElementById('processes-input').style.display = 'none';
    document.getElementById('results').style.display = 'none';
    
    // Clear data
    processes = [];
    results = [];
    ganttChart = [];
    currentAlgorithm = '';
    
    hideError();
    showNotification('تم إعادة تعيين جميع البيانات', 'info');
}

function exportResults() {
    if (results.length === 0) {
        showNotification('لا توجد نتائج للتصدير', 'warning');
        return;
    }
    
    let csvContent = "العملية,وقت الوصول,وقت التنفيذ,وقت البداية,وقت الانتهاء,وقت الانتظار,وقت الاستجابة\n";
    
    results.forEach(result => {
        csvContent += `${result.process},${result.arrivalTime},${result.burstTime},${result.startTime},${result.endTime},${result.waitingTime},${result.turnaroundTime}\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `cpu_scheduling_results_${currentAlgorithm}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('تم تصدير النتائج بنجاح', 'success');
}

function shareResults() {
    if (results.length === 0) {
        showNotification('لا توجد نتائج للمشاركة', 'warning');
        return;
    }
    
    const shareData = {
        algorithm: currentAlgorithm,
        processes: processes,
        results: results,
        ganttChart: ganttChart
    };
    
    const shareText = `نتائج محاكاة خوارزمية ${algorithmInfo[currentAlgorithm].title}:\n` +
                     `متوسط وقت الانتظار: ${(results.reduce((sum, r) => sum + r.waitingTime, 0) / results.length).toFixed(2)}\n` +
                     `متوسط وقت الاستجابة: ${(results.reduce((sum, r) => sum + r.turnaroundTime, 0) / results.length).toFixed(2)}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'نتائج محاكي جدولة المعالجات',
            text: shareText,
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(shareText).then(() => {
            showNotification('تم نسخ النتائج إلى الحافظة', 'success');
        });
    }
}

// ===== CSS Animations and Styles =====
const additionalStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease-out;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification-success {
        background: var(--running-process-color);
    }
    
    .notification-warning {
        background: var(--waiting-process-color);
        color: var(--text-color);
    }
    
    .notification-info {
        background: var(--primary-color);
    }
    
    .notification-error {
        background: var(--error-color);
    }
    
    .color-scheme-controls {
        margin-top: 20px;
        padding-top: 20px;
        border-top: 2px solid var(--light-gray);
    }
    
    .color-scheme-controls h5 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        color: var(--text-color);
        font-size: 16px;
    }
    
    .color-scheme-buttons {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }
    
    .color-scheme-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 8px 12px;
        border: 2px solid var(--light-gray);
        border-radius: 8px;
        background: var(--white);
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 12px;
    }
    
    .color-scheme-btn:hover {
        border-color: var(--primary-color);
        transform: translateY(-2px);
    }
    
    .color-scheme-btn.active {
        border-color: var(--highlight-color);
        background: var(--highlight-color);
        color: var(--white);
    }
    
    .color-preview {
        display: flex;
        gap: 2px;
    }
    
    .color-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.3);
    }
    
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .form-input, .form-select {
        transition: all 0.3s ease;
    }
    
    .form-input:focus, .form-select:focus {
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(30, 136, 229, 0.2);
    }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

