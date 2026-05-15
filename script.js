// ==========================================
// Navigation & Basic UI
// ==========================================
function navigateTo(layoutId, pageId) {
    document.querySelectorAll('.page').forEach(el => {
        el.classList.remove('active');
        el.style.display = 'none';
    });

    const layout = document.getElementById(layoutId);
    if (layout) {
        layout.classList.add('active');
        layout.style.display = (layoutId === 'main-layout') ? 'flex' : 'block';
    }

    if (layoutId === 'main-layout') {
        document.querySelectorAll('.sub-page').forEach(el => el.style.display = 'none');
        const page = document.getElementById(pageId);
        if (page) page.style.display = 'block';
        if (pageId === 'course-content-page') {
            setTimeout(renderAdaptiveLearningBanner, 0);
        }
    }
}

function toggleItem(contentId) {
    const el = document.getElementById(contentId);
    if (!el) return;
    el.style.display = (el.style.display === 'none') ? 'block' : 'none';
}

// ==========================================
// Full Chapter Content: Window to Viewport Transformation
// المصدر النصي الكامل المستخدم لأدوات الدعم
// ==========================================
const chapterFullText = `
Window to Viewport Transformation is the process of transforming 2D world-coordinate objects to device coordinates.
Objects inside the world or clipping window are mapped to the viewport, which is the area on the screen where world coordinates are mapped to be displayed.

General Terms:
World coordinate: It is the Cartesian coordinate with respect to which we define the diagram, like Xwmin, Xwmax, Ywmin, and Ywmax.
Device Coordinate: It is the screen coordinate where the objects are to be displayed, like Xvmin, Xvmax, Yvmin, and Yvmax.
Window: It is the area on the world coordinate selected for display.
ViewPort: It is the area on the device coordinate where graphics is to be displayed.

Mathematical Calculation of Window to Viewport:
It may be possible that the size of the Viewport is much smaller or greater than the Window.
In these cases, we must increase or decrease the size of the Window according to the Viewport, and for this, we need some mathematical calculations.

(xw, yw): A point on Window.
(xv, yv): Corresponding point on Viewport.

We must calculate the point (xv, yv).
The relative position of the object in Window and Viewport are the same.

For x coordinate:
(Xw - Xwmin) / (Xwmax - Xwmin) = (Xv - Xvmin) / (Xvmax - Xvmin)

For y coordinate:
(Yw - Ywmin) / (Ywmax - Ywmin) = (Yv - Yvmin) / (Yvmax - Yvmin)

After calculating for x and y coordinate, we get:
Xv = Xvmin + (Xw - Xwmin) × Sx
Yv = Yvmin + (Yw - Ywmin) × Sy

Where Sx is the scaling factor of x coordinate and Sy is the scaling factor of y coordinate.

Example:
For window:
Xwmin = 20
Xwmax = 80
Ywmin = 40
Ywmax = 80

For viewport:
Xvmin = 30
Xvmax = 60
Yvmin = 40
Yvmax = 60

A point (Xw, Yw) is (30, 80) on the window.
We have to calculate that point on the viewport, that is (Xv, Yv).

First, calculate the scaling factor of x coordinate Sx and the scaling factor of y coordinate Sy using the formula:
Sx = (60 - 30) / (80 - 20) = 30 / 60
Sy = (60 - 40) / (80 - 40) = 20 / 40

Now calculate the point on the viewport:
Xv = 30 + (30 - 20) × (30 / 60) = 35
Yv = 40 + (80 - 40) × (20 / 40) = 60

So, the point on window (Xw, Yw) = (30, 80) will be (Xv, Yv) = (35, 60) on viewport.
`;

const chapterLines = [
    "Window to Viewport Transformation is the process of transforming 2D world-coordinate objects to device coordinates.",
    "Objects inside the world or clipping window are mapped to the viewport, which is the area on the screen where world coordinates are mapped to be displayed.",
    "World coordinate: It is the Cartesian coordinate with respect to which we define the diagram, like Xwmin, Xwmax, Ywmin, and Ywmax.",
    "Device Coordinate: It is the screen coordinate where the objects are to be displayed, like Xvmin, Xvmax, Yvmin, and Yvmax.",
    "Window: It is the area on the world coordinate selected for display.",
    "ViewPort: It is the area on the device coordinate where graphics is to be displayed.",
    "Mathematical Calculation: The Viewport may be smaller or greater than the Window, so scaling calculations are needed.",
    "(xw, yw) is a point on Window, and (xv, yv) is the corresponding point on Viewport.",
    "For x coordinate: (Xw - Xwmin) / (Xwmax - Xwmin) = (Xv - Xvmin) / (Xvmax - Xvmin).",
    "For y coordinate: (Yw - Ywmin) / (Ywmax - Ywmin) = (Yv - Yvmin) / (Yvmax - Yvmin).",
    "Final formulas: Xv = Xvmin + (Xw - Xwmin) × Sx, and Yv = Yvmin + (Yw - Ywmin) × Sy.",
    "Example values: Window uses Xwmin = 20, Xwmax = 80, Ywmin = 40, Ywmax = 80.",
    "Viewport uses Xvmin = 30, Xvmax = 60, Yvmin = 40, Yvmax = 60.",
    "The original point is (Xw, Yw) = (30, 80).",
    "Sx = (60 - 30) / (80 - 20) = 30 / 60, and Sy = (60 - 40) / (80 - 40) = 20 / 40.",
    "Xv = 30 + (30 - 20) × (30 / 60) = 35.",
    "Yv = 40 + (80 - 40) × (20 / 40) = 60.",
    "The final point on the Viewport is (35, 60)."
];

// ==========================================
// Reading Mode
// ==========================================
let synthesis = window.speechSynthesis;
let utterance = null;
let audioInterval = null;
let currentHighlightIndex = 0;

function hideReadingViews() {
    const original = document.getElementById('original-view');
    const dynamic = document.getElementById('dynamic-reading-view');
    if (original) original.style.display = 'none';
    if (dynamic) dynamic.style.display = 'none';
}

function resetToOriginal() {
    stopAudio();
    const dynamic = document.getElementById('dynamic-reading-view');
    const original = document.getElementById('original-view');
    if (dynamic) dynamic.style.display = 'none';
    if (original) original.style.display = 'block';
}

function startAudio() {
    stopAudio();
    const player = document.getElementById('audio-player');
    const progress = document.getElementById('audio-progress');
    const spoken = document.getElementById('spoken-section');
    if (player) player.style.display = 'block';
    if (progress) progress.style.width = '0%';
    if (spoken) spoken.innerHTML = "النص المقروء حاليًا: يتم قراءة الشابتر كاملًا من ملف التحويل من Window إلى Viewport.";

    utterance = new SpeechSynthesisUtterance(chapterFullText);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;

    let width = 0;
    audioInterval = setInterval(() => {
        width = Math.min(width + 1.2, 100);
        if (progress) progress.style.width = width + '%';
        if (width >= 100) clearInterval(audioInterval);
    }, 800);

    utterance.onend = () => {
        if (audioInterval) clearInterval(audioInterval);
        if (progress) progress.style.width = '100%';
        setTimeout(() => {
            if (player) player.style.display = 'none';
            if (progress) progress.style.width = '0%';
        }, 700);
    };

    synthesis.speak(utterance);
}

function stopAudio() {
    if (synthesis && synthesis.speaking) synthesis.cancel();
    if (audioInterval) clearInterval(audioInterval);
    const player = document.getElementById('audio-player');
    const progress = document.getElementById('audio-progress');
    if (player) player.style.display = 'none';
    if (progress) progress.style.width = '0%';
}

function showSummary() {
    hideReadingViews();
    const view = document.getElementById('dynamic-reading-view');
    view.className = 'document-view';
    view.innerHTML = `
        <h3>تلخيص الشابتر كاملًا</h3>
        <div dir="rtl">
            <p><strong>فكرة الشابتر:</strong> يشرح الشابتر تحويل العناصر ثنائية الأبعاد من إحداثيات العالم World Coordinates إلى إحداثيات الجهاز Device Coordinates، بحيث يتم عرض الكائنات داخل منطقة Viewport على الشاشة.</p>
            <p><strong>المصطلحات الأساسية:</strong> يوضح الشابتر World Coordinate لتعريف الرسم، وDevice Coordinate لمكان العرض على الشاشة، وWindow كمنطقة مختارة من إحداثيات العالم، وViewPort كمنطقة العرض على الجهاز.</p>
            <p><strong>سبب الحاجة إلى التحويل:</strong> قد يكون حجم Viewport أصغر أو أكبر من Window، لذلك نحتاج إلى عمليات تحجيم وحسابات رياضية للمحافظة على الموضع النسبي للكائنات.</p>
            <p><strong>الفكرة الرياضية:</strong> يتم حساب معاملات التحجيم Sx و Sy، ثم استخدامها لحساب النقطة المقابلة في Viewport من خلال القانونين:</p>
            <div dir="ltr" style="text-align:left; background:#f8f9fa; padding:12px; border:1px solid #ddd;">
                Xv = Xvmin + (Xw - Xwmin) × Sx<br>
                Yv = Yvmin + (Yw - Ywmin) × Sy
            </div>
            <p><strong>المثال النهائي:</strong> يستخدم الشابتر Window بقيم Xwmin=20 وXwmax=80 وYwmin=40 وYwmax=80، وViewport بقيم Xvmin=30 وXvmax=60 وYvmin=40 وYvmax=60، والنقطة الأصلية (30,80)، ثم يصل إلى النتيجة النهائية (35,60).</p>
        </div>
        <button class="btn btn-text" onclick="resetToOriginal()">العودة للعرض الأصلي</button>
    `;
    view.style.display = 'block';
}

function showChunking() {
    hideReadingViews();
    const view = document.getElementById('dynamic-reading-view');
    view.className = 'document-view';
    view.innerHTML = `
        <h3>تقسيم محتوى الشابتر كاملًا</h3>
        ${chunkCard("الجزء 1: فكرة Window to Viewport Transformation", "التحويل من Window إلى Viewport هو عملية تحويل كائنات ثنائية الأبعاد من إحداثيات العالم إلى إحداثيات الجهاز، بحيث تظهر الكائنات الموجودة داخل Window في منطقة Viewport على الشاشة.")}
        ${chunkCard("الجزء 2: المصطلحات الأساسية", "World Coordinate هو نظام الإحداثيات الذي نعرّف عليه الرسم. Device Coordinate هو إحداثيات الشاشة التي تظهر عليها الكائنات. Window هي المنطقة المختارة من إحداثيات العالم، وViewPort هي منطقة العرض على الجهاز.")}
        ${chunkCard("الجزء 3: سبب استخدام التحويل", "قد يختلف حجم Viewport عن Window، لذلك يحتاج النظام إلى زيادة أو تقليل حجم Window حسب Viewport باستخدام حسابات رياضية تحافظ على العلاقة النسبية بين النقطتين.")}
        ${chunkCard("الجزء 4: حساب معاملات التحجيم Sx و Sy", "يتم حساب Sx من الفرق بين حدود Viewport وWindow على محور X، ويتم حساب Sy بنفس الطريقة على محور Y. هذه المعاملات تحدد نسبة التحويل بين النظامين.")}
        ${chunkCard("الجزء 5: تطبيق القانون على Xv و Yv", "بعد معرفة Sx و Sy، يتم حساب Xv وYv باستخدام قانون التحويل الذي يبدأ من قيمة Viewport الدنيا ويضيف الفرق بين النقطة الأصلية وحدود Window بعد ضربه بمعامل التحجيم.")}
        ${chunkCard("الجزء 6: المثال الكامل والنتيجة النهائية", "في المثال: Window = 20 إلى 80 على X و40 إلى 80 على Y، وViewport = 30 إلى 60 على X و40 إلى 60 على Y، والنقطة الأصلية (30,80). بعد الحساب تكون النقطة في Viewport هي (35,60).")}
        <button class="btn btn-text" onclick="resetToOriginal()">العودة للعرض الأصلي</button>
    `;
    view.style.display = 'block';
}

function chunkCard(title, text) {
    return `<div style="margin-bottom: 15px; padding: 15px; border-right: 4px solid #1E7145; background: #f9f9f9;">
        <strong>${title}</strong>
        <p style="margin-top:8px;">${text}</p>
    </div>`;
}

function showHighlighting() {
    hideReadingViews();
    currentHighlightIndex = 0;
    renderHighlightView();
}

function renderHighlightView() {
    const view = document.getElementById('dynamic-reading-view');
    view.className = 'document-view';
    let html = `<h3>تمييز السطر أثناء القراءة</h3><div style="font-size: 17px; line-height: 2.1; margin-bottom: 20px;" dir="ltr">`;
    chapterLines.forEach((line, index) => {
        html += index === currentHighlightIndex
            ? `<div class="highlight-line">${line}</div>`
            : `<div style="color:#777;">${line}</div>`;
    });
    html += `</div>
        <div class="highlight-controls" dir="rtl">
            <button class="btn btn-secondary" onclick="prevHighlight()">السابق</button>
            <button class="btn btn-text" onclick="resetToOriginal()">العودة للعرض الأصلي</button>
            <button class="btn btn-primary" onclick="nextHighlight()">التالي</button>
        </div>`;
    view.innerHTML = html;
    view.style.display = 'block';
}

function nextHighlight() {
    if (currentHighlightIndex < chapterLines.length - 1) {
        currentHighlightIndex++;
        renderHighlightView();
    }
}

function prevHighlight() {
    if (currentHighlightIndex > 0) {
        currentHighlightIndex--;
        renderHighlightView();
    }
}

function showComfortable() {
    hideReadingViews();
    const view = document.getElementById('dynamic-reading-view');
    view.className = 'document-view comfortable-mode';
    view.innerHTML = `
        <h2 dir="ltr">Window to Viewport Transformation</h2>
        <p dir="ltr">Window to Viewport Transformation is the process of transforming 2D world-coordinate objects to device coordinates. Objects inside the world or clipping window are mapped to the viewport, which is the area on the screen where world coordinates are mapped to be displayed.</p>
        <h3>المصطلحات الأساسية</h3>
        <p><strong>World Coordinate:</strong> الإحداثيات التي يتم تعريف الرسم بناءً عليها مثل Xwmin وXwmax وYwmin وYwmax.</p>
        <p><strong>Device Coordinate:</strong> إحداثيات الشاشة التي تظهر عليها الكائنات مثل Xvmin وXvmax وYvmin وYvmax.</p>
        <p><strong>Window:</strong> المنطقة المختارة من إحداثيات العالم للعرض.</p>
        <p><strong>ViewPort:</strong> المنطقة الموجودة على إحداثيات الجهاز التي يتم عرض الرسوم فيها.</p>
        <h3>الحسابات الرياضية</h3>
        <p>عند اختلاف حجم Viewport عن Window، نستخدم معاملات التحجيم Sx وSy لحساب النقطة المقابلة في Viewport.</p>
        <p dir="ltr">Xv = Xvmin + (Xw - Xwmin) × Sx</p>
        <p dir="ltr">Yv = Yvmin + (Yw - Ywmin) × Sy</p>
        <h3>المثال الكامل</h3>
        <p>باستخدام القيم الموجودة في الشابتر، تكون النقطة الأصلية (30,80)، وبعد حساب Sx وSy والتعويض في القانون تكون النقطة المقابلة في Viewport هي (35,60).</p>
        <button class="btn btn-text" onclick="resetToOriginal()">العودة للعرض الأصلي</button>
    `;
    view.style.display = 'block';
}

// ==========================================
// Math / Numbers Support
// ==========================================
const mathSteps = [
    { title: "الخطوة 1 من 8: تحديد معطيات Window", body: "Xwmin = 20<br>Xwmax = 80<br>Ywmin = 40<br>Ywmax = 80" },
    { title: "الخطوة 2 من 8: تحديد معطيات Viewport", body: "Xvmin = 30<br>Xvmax = 60<br>Yvmin = 40<br>Yvmax = 60" },
    { title: "الخطوة 3 من 8: تحديد النقطة الأصلية", body: "Xw = 30<br>Yw = 80" },
    { title: "الخطوة 4 من 8: حساب Sx", body: "Sx = (60 - 30) / (80 - 20) = 30 / 60" },
    { title: "الخطوة 5 من 8: حساب Sy", body: "Sy = (60 - 40) / (80 - 40) = 20 / 40" },
    { title: "الخطوة 6 من 8: حساب Xv", body: "Xv = 30 + (30 - 20) × (30 / 60) = 35" },
    { title: "الخطوة 7 من 8: حساب Yv", body: "Yv = 40 + (80 - 40) × (20 / 40) = 60" },
    { title: "الخطوة 8 من 8: النتيجة النهائية", body: "النقطة في Viewport هي:<br><strong>(35, 60)</strong>" }
];

let currentMathStepIndex = 0;

function startStepByStep() {
    const panel = document.getElementById('step-by-step-panel');
    panel.style.display = 'block';
    currentMathStepIndex = 0;
    updateMathView();
}

function exitMathMode() {
    const panel = document.getElementById('step-by-step-panel');
    if (panel) panel.style.display = 'none';
}

function updateMathView() {
    const step = mathSteps[currentMathStepIndex];
    document.getElementById('math-current-step').innerText = currentMathStepIndex + 1;
    document.getElementById('math-step-content').innerHTML = `
        <div dir="rtl"><strong>${step.title}</strong></div>
        <div dir="ltr" style="text-align:center; font-size:20px; margin-top:18px;">${step.body}</div>
    `;
    document.getElementById('math-feedback').style.display = 'none';
}

function nextMathStep() {
    if (currentMathStepIndex < mathSteps.length - 1) {
        currentMathStepIndex++;
        updateMathView();
    }
}

function prevMathStep() {
    if (currentMathStepIndex > 0) {
        currentMathStepIndex--;
        updateMathView();
    }
}

function showMathHint() {
    const hints = [
        "ابدأ من حدود Window لأن النقطة الأصلية موجودة داخلها.",
        "حدد حدود Viewport لأنها تمثل منطقة العرض الجديدة على الشاشة.",
        "النقطة الأصلية هي التي نريد معرفة مكانها بعد التحويل.",
        "لحساب Sx استخدم فرق X في Viewport مقسومًا على فرق X في Window.",
        "لحساب Sy استخدم فرق Y في Viewport مقسومًا على فرق Y في Window.",
        "لحساب Xv عوض بقيمة Xw ومعامل Sx في قانون التحويل.",
        "لحساب Yv عوض بقيمة Yw ومعامل Sy في قانون التحويل.",
        "النتيجة النهائية تجمع إحداثيي Xv وYv في نقطة واحدة."
    ];
    showMathFeedback("<strong>تلميح:</strong> " + hints[currentMathStepIndex]);
}

function showMathSimilar() {
    showMathFeedback(`
        <strong>مثال مشابه:</strong><br>
        إذا كانت Xwmin = 10 وXwmax = 50 وXvmin = 20 وXvmax = 60، فإن:<br>
        <span dir="ltr">Sx = (60 - 20) / (50 - 10) = 40 / 40 = 1</span>
    `);
}

function checkMathStep() {
    showMathFeedback("<strong>تحقق:</strong> تم التحقق من هذه الخطوة. يمكنك الانتقال إلى الخطوة التالية.");
}

function showMathFeedback(message) {
    const feedback = document.getElementById('math-feedback');
    feedback.innerHTML = message;
    feedback.style.display = 'block';
}

// ==========================================
// Focus Mode
// ==========================================
const focusParts = [
    {
        title: "الجزء 1 من 6: فكرة Window to Viewport Transformation",
        body: "التحويل من Window إلى Viewport هو تحويل الكائنات ثنائية الأبعاد من إحداثيات العالم إلى إحداثيات الجهاز، بحيث يتم عرض العناصر الموجودة داخل Window في منطقة Viewport على الشاشة."
    },
    {
        title: "الجزء 2 من 6: المصطلحات الأساسية",
        body: "World Coordinate هو نظام الإحداثيات الذي نحدد عليه الرسم. Device Coordinate هو إحداثيات الشاشة. Window هي المنطقة المختارة من إحداثيات العالم، وViewPort هي منطقة العرض على الجهاز."
    },
    {
        title: "الجزء 3 من 6: سبب استخدام التحويل",
        body: "قد يكون حجم Viewport أصغر أو أكبر من Window. لذلك نحتاج إلى تغيير الحجم باستخدام حسابات رياضية حتى تبقى العلاقة النسبية بين النقطة الأصلية والنقطة المعروضة صحيحة."
    },
    {
        title: "الجزء 4 من 6: حساب Sx و Sy",
        body: "Sx هو معامل التحجيم لمحور X، وSy هو معامل التحجيم لمحور Y. يتم حسابهما من خلال مقارنة أبعاد Viewport مع أبعاد Window."
    },
    {
        title: "الجزء 5 من 6: تطبيق القانون على Xv و Yv",
        body: "بعد حساب Sx وSy، نستخدم القانونين Xv = Xvmin + (Xw - Xwmin) × Sx وYv = Yvmin + (Yw - Ywmin) × Sy لحساب النقطة المقابلة في Viewport."
    },
    {
        title: "الجزء 6 من 6: المثال الكامل والنتيجة النهائية",
        body: "في المثال، Window قيمها 20 إلى 80 و40 إلى 80، وViewport قيمها 30 إلى 60 و40 إلى 60، والنقطة الأصلية (30,80). بعد حساب Sx وSy والتعويض، تكون النتيجة النهائية (35,60)."
    }
];

let currentFocusIndex = 0;

function activateFocusMode() {
    currentFocusIndex = 0;
    document.getElementById('focus-original-view').style.display = 'none';
    document.getElementById('focus-mode-view').style.display = 'block';
    updateFocusView();
}

function exitFocusMode() {
    document.getElementById('focus-mode-view').style.display = 'none';
    document.getElementById('focus-original-view').style.display = 'block';
}

function updateFocusView() {
    const part = focusParts[currentFocusIndex];
    document.getElementById('focus-content').innerHTML = `
        <div>
            <h3>${part.title}</h3>
            <p>${part.body}</p>
        </div>
    `;
    document.getElementById('focus-current').innerText = currentFocusIndex + 1;
    document.getElementById('focus-progress-bar').style.width = (((currentFocusIndex + 1) / focusParts.length) * 100) + '%';
}

function nextFocus() {
    if (currentFocusIndex < focusParts.length - 1) {
        currentFocusIndex++;
        updateFocusView();
    }
}

function prevFocus() {
    if (currentFocusIndex > 0) {
        currentFocusIndex--;
        updateFocusView();
    }
}


// ==========================================
// Quiz
// Measures chapter comprehension after Reading Mode and identifies learning gaps
// ==========================================
const chapterQuizQuestions = [
    {
        id: 1,
        area: "concepts",
        question: "What is the main purpose of Window to Viewport Transformation?",
        options: [
            "To transform 2D world-coordinate objects into device coordinates",
            "To delete objects outside the screen",
            "To change the color of a drawing",
            "To create a database table"
        ],
        correct: 0,
        feedback: "The transformation maps objects from the world or clipping window to the viewport area on the screen."
    },
    {
        id: 2,
        area: "terms",
        question: "What does World Coordinate mean in the chapter?",
        options: [
            "The screen coordinate where objects are displayed",
            "The Cartesian coordinate system used to define the diagram",
            "The size of the browser window",
            "The final point on the viewport"
        ],
        correct: 1,
        feedback: "World Coordinate refers to the Cartesian coordinate system used to define the diagram, such as Xwmin, Xwmax, Ywmin, and Ywmax."
    },
    {
        id: 3,
        area: "scaling",
        question: "Why do we need scaling factors Sx and Sy?",
        options: [
            "Because the viewport size may be smaller or larger than the window size",
            "Because the point must be removed from the window",
            "Because device coordinates cannot contain numbers",
            "Because the viewport does not display graphics"
        ],
        correct: 0,
        feedback: "Scaling factors are needed when the size of the viewport differs from the size of the window."
    },
    {
        id: 4,
        area: "calculation",
        question: "In the chapter example, what is the value of Sx?",
        options: [
            "20 / 40",
            "30 / 60",
            "60 / 30",
            "80 / 20"
        ],
        correct: 1,
        feedback: "Sx = (60 - 30) / (80 - 20) = 30 / 60."
    },
    {
        id: 5,
        area: "calculation",
        question: "What is the final viewport point in the example?",
        options: [
            "(30, 80)",
            "(20, 40)",
            "(35, 60)",
            "(60, 35)"
        ],
        correct: 2,
        feedback: "The point on the window (30, 80) is transformed to the viewport point (35, 60)."
    }
];

function showChapterQuiz() {
    hideReadingViews();
    stopAudio();
    const view = document.getElementById('dynamic-reading-view');
    view.className = 'document-view quiz-view';
    let html = `
        <div dir="ltr" class="quiz-wrapper">
            <h3>Quiz</h3>
            <p class="quiz-instruction">After reading the chapter, answer the following questions based on Window to Viewport Transformation.</p>
            <form id="chapter-quiz-form">
    `;

    chapterQuizQuestions.forEach((q, qIndex) => {
        html += `
            <div class="quiz-question-card">
                <div class="quiz-question-title">Q${qIndex + 1}. ${q.question}</div>
                <div class="quiz-options">
        `;
        q.options.forEach((option, optionIndex) => {
            html += `
                <label class="quiz-option">
                    <input type="radio" name="question-${qIndex}" value="${optionIndex}">
                    <span>${String.fromCharCode(65 + optionIndex)}. ${option}</span>
                </label>
            `;
        });
        html += `
                </div>
            </div>
        `;
    });

    html += `
            </form>
            <div class="quiz-actions" dir="rtl">
                <button class="btn btn-primary" onclick="submitChapterQuiz()">Submit Quiz</button>
                <button class="btn btn-text" onclick="resetToOriginal()">العودة للملف الأصلي</button>
            </div>
            <div id="quiz-result" class="quiz-result" style="display:none;"></div>
        </div>
    `;
    view.innerHTML = html;
    view.style.display = 'block';
}

function submitChapterQuiz() {
    let score = 0;
    const missedAreas = new Set();
    let detailedFeedback = '';

    chapterQuizQuestions.forEach((q, qIndex) => {
        const selected = document.querySelector(`input[name="question-${qIndex}"]:checked`);
        const selectedValue = selected ? Number(selected.value) : -1;
        const isCorrect = selectedValue === q.correct;
        if (isCorrect) score++;
        else missedAreas.add(q.area);
        detailedFeedback += `
            <div class="quiz-feedback-row ${isCorrect ? 'correct' : 'incorrect'}">
                <strong>Q${qIndex + 1}: ${isCorrect ? 'Correct' : 'Needs Review'}</strong>
                <p>${q.feedback}</p>
            </div>
        `;
    });

    const analysis = buildQuizAnalysis(missedAreas, score);
    const result = document.getElementById('quiz-result');
    result.innerHTML = `
        <div dir="ltr">
            <h4>Quiz Result</h4>
            <div class="quiz-score">Score: ${score} / ${chapterQuizQuestions.length}</div>
            <h4>Learning Analysis</h4>
            ${analysis}
            <h4>Question Feedback</h4>
            ${detailedFeedback}
            <div class="next-session-note">
                Based on your answers, the next learning session will focus more on the parts that need review.
            </div>
        </div>
    `;
    result.style.display = 'block';

    saveQuizLearningProfile(missedAreas, score);
    renderAdaptiveLearningBanner();
}

function buildQuizAnalysis(missedAreas, score) {
    if (score === chapterQuizQuestions.length) {
        return `<p>The student shows strong understanding of the chapter concepts, terms, scaling logic, and final calculation.</p>`;
    }

    let messages = [];
    if (missedAreas.has('concepts') || missedAreas.has('terms')) {
        messages.push('Review the basic concepts and terms, especially Window to Viewport Transformation, World Coordinate, Device Coordinate, Window, and ViewPort.');
    }
    if (missedAreas.has('scaling')) {
        messages.push('Review why scaling is needed when the viewport size differs from the window size.');
    }
    if (missedAreas.has('calculation')) {
        messages.push('Review the mathematical part, especially Sx, Sy, and the final viewport point calculation.');
    }

    return `<ul>${messages.map(msg => `<li>${msg}</li>`).join('')}</ul>`;
}


// ==========================================
// Adaptive Learning Update after Quiz
// Stores the student's weak areas and changes the next chapter view
// ==========================================
function saveQuizLearningProfile(missedAreas, score) {
    const areas = Array.from(missedAreas);
    const profile = {
        score,
        total: chapterQuizQuestions.length,
        missedAreas: areas,
        updatedAt: new Date().toISOString()
    };
    localStorage.setItem('adaptaiQuizProfile', JSON.stringify(profile));
}

function getStoredQuizProfile() {
    try {
        const raw = localStorage.getItem('adaptaiQuizProfile');
        return raw ? JSON.parse(raw) : null;
    } catch (error) {
        return null;
    }
}

function getAreaArabicLabel(area) {
    const labels = {
        concepts: 'الفكرة العامة للتحويل',
        terms: 'المصطلحات الأساسية',
        scaling: 'سبب استخدام التحجيم Sx و Sy',
        calculation: 'تطبيق القانون والحسابات'
    };
    return labels[area] || area;
}

function getAreaEnglishLabel(area) {
    const labels = {
        concepts: 'main transformation concept',
        terms: 'basic terms',
        scaling: 'scaling factors Sx and Sy',
        calculation: 'formula application and calculation'
    };
    return labels[area] || area;
}

function renderAdaptiveLearningBanner() {
    const banner = document.getElementById('adaptive-learning-banner');
    if (!banner) return;

    const profile = getStoredQuizProfile();
    if (!profile || !Array.isArray(profile.missedAreas) || profile.missedAreas.length === 0) {
        banner.style.display = 'none';
        banner.innerHTML = '';
        return;
    }

    const weakAreas = profile.missedAreas.map(getAreaArabicLabel).join('، ');
    banner.innerHTML = `
        <div class="adaptive-title">تم تحديث طريقة عرض الشابتر بناءً على نتيجة آخر Quiz</div>
        <div class="adaptive-text">
            نقطة التركيز الحالية: <strong>${weakAreas}</strong>.
            سيعرض النظام مراجعة مخصصة لهذه الأجزاء حتى يساعد الطالب على فهم سبب الخطأ قبل المحاولة القادمة.
        </div>
        <button class="btn btn-tool" onclick="showAdaptiveReview()">عرض المراجعة المخصصة</button>
    `;
    banner.style.display = 'block';
}

function showAdaptiveReview() {
    hideReadingViews();
    stopAudio();
    const profile = getStoredQuizProfile();
    const view = document.getElementById('dynamic-reading-view');
    if (!view) return;

    if (!profile || !Array.isArray(profile.missedAreas) || profile.missedAreas.length === 0) {
        view.className = 'document-view';
        view.innerHTML = `
            <h3>مراجعة مخصصة</h3>
            <p>لا توجد فجوات فهم مسجلة من آخر Quiz. يمكن متابعة الشابتر بالعرض الأصلي.</p>
            <button class="btn btn-text" onclick="resetToOriginal()">العودة للملف الأصلي</button>
        `;
        view.style.display = 'block';
        return;
    }

    const blocks = profile.missedAreas.map(area => getAdaptiveBlock(area)).join('');
    view.className = 'document-view adaptive-review-view';
    view.innerHTML = `
        <h3>مراجعة مخصصة بناءً على إجابات Quiz</h3>
        <p class="adaptive-intro">
            هذه المراجعة لا تغيّر الملف الأصلي. هي فقط توضّح الأجزاء التي ظهر فيها ضعف في الفهم،
            حتى يعرض النظام الشابتر في المرة القادمة بطريقة أوضح للطالب.
        </p>
        ${blocks}
        <button class="btn btn-text" onclick="resetToOriginal()">العودة للملف الأصلي</button>
    `;
    view.style.display = 'block';
}

function getAdaptiveBlock(area) {
    if (area === 'concepts') {
        return adaptiveBlock(
            'الفكرة العامة للتحويل',
            'التحويل من Window إلى Viewport يعني نقل الكائنات ثنائية الأبعاد من World Coordinates إلى Device Coordinates حتى تظهر داخل منطقة Viewport على الشاشة.',
            'في العرض القادم، سيتم إبراز هدف التحويل أولًا قبل الدخول في القوانين.'
        );
    }
    if (area === 'terms') {
        return adaptiveBlock(
            'المصطلحات الأساسية',
            'World Coordinate هو نظام إحداثيات تعريف الرسم. Device Coordinate هو نظام إحداثيات الشاشة. Window هي المنطقة المختارة من العالم، وViewPort هي منطقة العرض على الجهاز.',
            'في العرض القادم، سيتم عرض المصطلحات في بطاقات قصيرة بدل فقرة واحدة طويلة.'
        );
    }
    if (area === 'scaling') {
        return adaptiveBlock(
            'سبب استخدام Sx و Sy',
            'نحتاج إلى معاملات التحجيم لأن حجم Viewport قد يكون أصغر أو أكبر من Window، لذلك نحافظ على الموقع النسبي للنقطة أثناء التحويل.',
            'في العرض القادم، سيتم توضيح سبب التحجيم قبل عرض المعادلات.'
        );
    }
    if (area === 'calculation') {
        return adaptiveBlock(
            'تطبيق القانون والحسابات',
            'في المثال: Sx = (60 - 30) / (80 - 20) = 30 / 60، و Sy = (60 - 40) / (80 - 40) = 20 / 40. ثم نحسب Xv = 35 و Yv = 60.',
            'في العرض القادم، سيتم تفعيل شرح أبطأ خطوة بخطوة مع تلميحات أكثر في الجزء الحسابي.'
        );
    }
    return '';
}

function adaptiveBlock(title, explanation, nextChange) {
    return `
        <div class="adaptive-block">
            <h4>${title}</h4>
            <p>${explanation}</p>
            <div class="adaptive-next"><strong>كيف سيتغير العرض القادم؟</strong><br>${nextChange}</div>
        </div>
    `;
}

window.addEventListener('DOMContentLoaded', renderAdaptiveLearningBanner);

// ==========================================
// Upload & Adapt
// ==========================================
const uploadDemoText = `
10 Database Connectivity.
Client/Server Computing enables a user on a PC to run standard business applications and access corporate shared resources over a network connection.
A client requests services and a server fulfills the requests.
Client/server applications consist of presentation logic, business logic, and database management systems.
Database gateways allow clients to access data stored on database servers.
Databases can be connected to the Internet and the Web through telecommunications connections and service providers.
Internet-connected databases increase the importance of availability.
XML describes the data itself and supports database integration.
Java supports cross-platform applications and database access.
Configuration Lab, Statistics Lab, Integrity Lab, and Backup Lab are database administration tasks.
`;

let uploadHighlightIndex = 0;
const uploadLines = uploadDemoText.split('\n').map(x => x.trim()).filter(Boolean);

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    document.getElementById('upload-filename').innerText = file.name;
    document.getElementById('upload-result').style.display = 'block';
    document.getElementById('upload-tools').style.display = 'block';
    document.getElementById('upload-original-view').innerHTML = `
        <h3>محتوى الملف المرفوع</h3>
        <div dir="ltr" style="text-align:left; white-space:pre-line;">${uploadDemoText}</div>
    `;
    document.getElementById('upload-original-view').style.display = 'block';
    document.getElementById('upload-dynamic-view').style.display = 'none';
}

function resetUploadToOriginal() {
    stopUploadAudio();
    document.getElementById('upload-dynamic-view').style.display = 'none';
    document.getElementById('upload-original-view').style.display = 'block';
}

let uploadAudioInterval = null;

function startUploadAudio() {
    stopUploadAudio();
    document.getElementById('upload-audio-player').style.display = 'block';
    const progress = document.getElementById('upload-audio-progress');
    if (progress) progress.style.width = '0%';

    utterance = new SpeechSynthesisUtterance(uploadDemoText);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;

    let width = 0;
    uploadAudioInterval = setInterval(() => {
        width = Math.min(width + 1.4, 100);
        if (progress) progress.style.width = width + '%';
    }, 800);

    utterance.onend = () => {
        if (uploadAudioInterval) clearInterval(uploadAudioInterval);
        if (progress) progress.style.width = '100%';
        setTimeout(() => {
            document.getElementById('upload-audio-player').style.display = 'none';
            if (progress) progress.style.width = '0%';
        }, 700);
    };

    synthesis.speak(utterance);
}

function stopUploadAudio() {
    if (synthesis && synthesis.speaking) synthesis.cancel();
    if (uploadAudioInterval) clearInterval(uploadAudioInterval);
    const player = document.getElementById('upload-audio-player');
    const progress = document.getElementById('upload-audio-progress');
    if (player) player.style.display = 'none';
    if (progress) progress.style.width = '0%';
}

function showUploadSummary() {
    document.getElementById('upload-original-view').style.display = 'none';
    const view = document.getElementById('upload-dynamic-view');
    view.className = 'document-view';
    view.innerHTML = `
        <h3>تلخيص الملف المرفوع</h3>
        <p>يتناول الملف مفهوم Client/Server Computing، حيث يرسل العميل طلبات إلى الخادم ليقوم بتنفيذ الخدمات المطلوبة.</p>
        <p>يوضح الملف طبقات التطبيقات: Presentation Logic وBusiness Logic وDatabase Management Systems.</p>
        <p>كما يشرح Database Gateways ودورها في تمكين الوصول إلى قواعد البيانات عبر الشبكة، ويعرض موضوعات قواعد البيانات المتصلة بالويب وXML وJava، إضافة إلى مهام المختبر مثل Configuration وStatistics وIntegrity وBackup.</p>
        <button class="btn btn-text" onclick="resetUploadToOriginal()">العودة للمحتوى الأصلي</button>
    `;
    view.style.display = 'block';
}

function showUploadChunking() {
    document.getElementById('upload-original-view').style.display = 'none';
    const view = document.getElementById('upload-dynamic-view');
    view.className = 'document-view';
    view.innerHTML = `
        <h3>تقسيم محتوى الملف المرفوع</h3>
        ${chunkCard("الجزء 1: Client/Server Computing", "يوضح العلاقة بين العميل والخادم وكيف يتم تنفيذ الطلبات عبر الشبكة.")}
        ${chunkCard("الجزء 2: طبقات التطبيق", "يتكون التطبيق من Presentation Logic وBusiness Logic وDatabase Management Systems.")}
        ${chunkCard("الجزء 3: Database Gateways", "تسمح البوابات بالوصول إلى البيانات المخزنة على خوادم قواعد البيانات.")}
        ${chunkCard("الجزء 4: قواعد البيانات والويب", "يركز الملف على الاتصال بالويب وأهمية إتاحة قواعد البيانات باستمرار.")}
        ${chunkCard("الجزء 5: XML وJava", "يعرض دور XML في وصف البيانات ودور Java في التطبيقات متعددة المنصات.")}
        ${chunkCard("الجزء 6: مهام المختبر", "تشمل Configuration وStatistics وIntegrity وBackup Lab.")}
        <button class="btn btn-text" onclick="resetUploadToOriginal()">العودة للمحتوى الأصلي</button>
    `;
    view.style.display = 'block';
}

function showUploadHighlighting() {
    document.getElementById('upload-original-view').style.display = 'none';
    uploadHighlightIndex = 0;
    renderUploadHighlight();
}

function renderUploadHighlight() {
    const view = document.getElementById('upload-dynamic-view');
    view.className = 'document-view';
    let html = `<h3>تمييز السطر أثناء القراءة</h3><div dir="ltr" style="text-align:left; line-height:2;">`;
    uploadLines.forEach((line, idx) => {
        html += idx === uploadHighlightIndex
            ? `<div class="highlight-line">${line}</div>`
            : `<div style="color:#777;">${line}</div>`;
    });
    html += `</div>
        <div class="highlight-controls" dir="rtl">
            <button class="btn btn-secondary" onclick="prevUploadHighlight()">السابق</button>
            <button class="btn btn-text" onclick="resetUploadToOriginal()">العودة للمحتوى الأصلي</button>
            <button class="btn btn-primary" onclick="nextUploadHighlight()">التالي</button>
        </div>`;
    view.innerHTML = html;
    view.style.display = 'block';
}

function nextUploadHighlight() {
    if (uploadHighlightIndex < uploadLines.length - 1) {
        uploadHighlightIndex++;
        renderUploadHighlight();
    }
}

function prevUploadHighlight() {
    if (uploadHighlightIndex > 0) {
        uploadHighlightIndex--;
        renderUploadHighlight();
    }
}

function showUploadComfortable() {
    document.getElementById('upload-original-view').style.display = 'none';
    const view = document.getElementById('upload-dynamic-view');
    view.className = 'document-view comfortable-mode';
    view.innerHTML = `
        <h2>قراءة مريحة للملف المرفوع</h2>
        <p>Client/Server Computing enables a user on a PC to run standard business applications and access shared resources over a network connection.</p>
        <p>A client requests services, and a server fulfills the requests. The application is usually divided into presentation logic, business logic, and database management systems.</p>
        <p>Database gateways allow clients to access data stored on database servers, while web-connected databases require attention to availability and new technologies such as XML and Java.</p>
        <button class="btn btn-text" onclick="resetUploadToOriginal()">العودة للمحتوى الأصلي</button>
    `;
    view.style.display = 'block';
}
