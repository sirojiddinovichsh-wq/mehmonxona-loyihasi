var defaultRooms = [];
for (var i = 0; i < 15; i++) {
    var num = 101 + i;
    var price = 200000;
    if (num >= 106 && num <= 110) price = 350000;
    if (num >= 111) price = 500000;
    defaultRooms.push({ raqam: num, narx: price, mehmon: "", kun: 0, muddat: "", historyId: null });
}

var rooms = defaultRooms;
var totalRevenue = 0;
var guestHistory = [];
var prevWeekRevenue = 2500000;

try {
    var savedRooms = localStorage.getItem('gh_rooms_hist');
    if (savedRooms) rooms = JSON.parse(savedRooms);
    var savedRev = localStorage.getItem('gh_rev_hist');
    if (savedRev) totalRevenue = Number(savedRev) || 0;
    var savedHist = localStorage.getItem('gh_guest_hist');
    if (savedHist) guestHistory = JSON.parse(savedHist);
} catch (e) {}

function saveState() {
    try {
        localStorage.setItem('gh_rooms_hist', JSON.stringify(rooms));
        localStorage.setItem('gh_rev_hist', String(totalRevenue));
        localStorage.setItem('gh_guest_hist', JSON.stringify(guestHistory));
    } catch (e) {}
    renderAll();
}

function navTo(secId) {
    document.getElementById('home-screen').style.display = 'none';
    var screens = document.querySelectorAll('.view-screen');
    for (var i = 0; i < screens.length; i++) {
        screens[i].classList.remove('active');
    }
    document.getElementById(secId).classList.add('active');
    document.getElementById('toast-box').className = 'toast';
    renderAll();
}

function navHome() {
    var screens = document.querySelectorAll('.view-screen');
    for (var i = 0; i < screens.length; i++) {
        screens[i].classList.remove('active');
    }
    document.getElementById('home-screen').style.display = 'block';
    renderAll();
}

function notify(msg, isErr) {
    var box = document.getElementById('toast-box');
    box.textContent = msg;
    box.className = isErr ? 'toast show-err' : 'toast show-ok';
}

function handleBook() {
    var num = Number(document.getElementById('sel-free-room').value);
    var name = document.getElementById('inp-guest').value.trim();
    var days = Number(document.getElementById('inp-days').value);

    if (!num) return notify("Bo'sh xona qolmagan!", true);
    if (!name) return notify("Xato: Mehmon ismini kiriting!", true);
    if (days < 1) return notify("Xato: Kamida 1 kecha kiriting!", true);

    var room = null;
    for (var i = 0; i < rooms.length; i++) {
        if (rooms[i].raqam === num) { room = rooms[i]; break; }
    }
    if (!room) return;

    var now = new Date();
    var checkout = new Date();
    checkout.setDate(checkout.getDate() + days);
    var dateText = checkout.toLocaleDateString() + " • 12:00 gacha";
    var checkinText = now.toLocaleDateString() + " " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    var sum = room.narx * days;
    var recordId = Date.now();

    room.mehmon = name;
    room.kun = days;
    room.muddat = dateText;
    room.historyId = recordId;

    guestHistory.unshift({
        id: recordId,
        raqam: num,
        mehmon: name,
        kun: days,
        summa: sum,
        kelgan: checkinText,
        holat: "Yashamoqda"
    });

    totalRevenue += sum;

    document.getElementById('inp-guest').value = "";
    notify("✅ Xona " + num + " (" + name + ") " + days + " kechaga band qilindi! +" + sum.toLocaleString() + " so'm", false);
    saveState();
}

function handleFree() {
    var num = Number(document.getElementById('sel-busy-room').value);
    if (!num) return notify("Bo'shatish uchun band xona yo'q!", true);

    for (var i = 0; i < rooms.length; i++) {
        if (rooms[i].raqam === num) {
            var hId = rooms[i].historyId;
            for (var h = 0; h < guestHistory.length; h++) {
                if (guestHistory[h].id === hId) {
                    guestHistory[h].holat = "Chiqib ketgan";
                    break;
                }
            }
            rooms[i].mehmon = "";
            rooms[i].kun = 0;
            rooms[i].muddat = "";
            rooms[i].historyId = null;
            break;
        }
    }
    notify("🔓 Xona " + num + " muvaffaqiyatli bo'shatildi.", false);
    saveState();
}

function resetTotal() {
    totalRevenue = 0;
    saveState();
}

function renderAll() {
    var freeList = [];
    var busyList = [];
    for (var i = 0; i < rooms.length; i++) {
        if (!rooms[i].mehmon) freeList.push(rooms[i]);
        else busyList.push(rooms[i]);
    }

    document.getElementById('home-free').textContent = freeList.length + " / 15";
    document.getElementById('home-busy').textContent = busyList.length + " / 15";
    document.getElementById('home-income').textContent = totalRevenue.toLocaleString() + " so'm";
    document.getElementById('home-history').textContent = guestHistory.length + " ta yozuv";

    var freeHtml = "";
    for (var j = 0; j < freeList.length; j++) {
        var r = freeList[j];
        freeHtml += '<div class="room-card is-free"><div class="rc-head"><span>Xona ' + r.raqam + '</span><span class="tag-free">BO\'SH</span></div><div class="rc-price">' + r.narx.toLocaleString() + ' so\'m / kecha</div></div>';
    }
    document.getElementById('list-free').innerHTML = freeHtml || "<p>Hozircha bo'sh xona qolmagan.</p>";

    var busyHtml = "";
    for (var k = 0; k < busyList.length; k++) {
        var b = busyList[k];
        busyHtml += '<div class="room-card is-busy"><div class="rc-head"><span>Xona ' + b.raqam + '</span><span class="tag-busy">BAND</span></div><div class="rc-guest">👤 ' + b.mehmon + '</div><div class="rc-time">⏳ ' + b.kun + ' kecha (' + b.muddat + ')</div></div>';
    }
    document.getElementById('list-busy').innerHTML = busyHtml || "<p>Hozircha band xonalar yo'q.</p>";

    var selFreeHtml = "";
    for (var m = 0; m < freeList.length; m++) {
        selFreeHtml += '<option value="' + freeList[m].raqam + '">Xona ' + freeList[m].raqam + ' — ' + freeList[m].narx.toLocaleString() + ' so\'m/kecha</option>';
    }
    document.getElementById('sel-free-room').innerHTML = selFreeHtml;

    var selBusyHtml = "";
    for (var n = 0; n < busyList.length; n++) {
        selBusyHtml += '<option value="' + busyList[n].raqam + '">Xona ' + busyList[n].raqam + ' (' + busyList[n].mehmon + ')</option>';
    }
    document.getElementById('sel-busy-room').innerHTML = selBusyHtml;

    document.getElementById('fin-total').textContent = totalRevenue.toLocaleString() + " so'm";
    var diff = (((totalRevenue - prevWeekRevenue) / prevWeekRevenue) * 100).toFixed(1);
    var pctEl = document.getElementById('fin-pct');
    var statusEl = document.getElementById('fin-status');

    if (Number(diff) >= 0) {
        pctEl.textContent = "+" + diff + "%";
        pctEl.style.color = '#34d399';
        statusEl.innerHTML = '<span class="pct-pill pct-pos">📈 O\'tgan haftadan ko\'p</span>';
    } else {
        pctEl.textContent = diff + "%";
        pctEl.style.color = '#f87171';
        statusEl.innerHTML = '<span class="pct-pill pct-neg">📉 O\'tgan haftadan kam</span>';
    }

    var ratio = Math.min(100, Math.round((totalRevenue / prevWeekRevenue) * 100));
    document.getElementById('fin-bar').style.width = ratio + "%";
    document.getElementById('bar-label').textContent = ratio + "%";

    // Mijozlar tarixi jadvali
    var histHtml = "";
    for (var h = 0; h < guestHistory.length; h++) {
        var item = guestHistory[h];
        var tag = item.holat === "Yashamoqda"
            ? '<span class="tag-busy">Yashamoqda</span>'
            : '<span class="tag-free">Chiqib ketgan</span>';
        histHtml += '<tr>' +
            '<td><strong>Xona ' + item.raqam + '</strong></td>' +
            '<td>' + item.mehmon + '</td>' +
            '<td>' + item.kun + ' kecha</td>' +
            '<td>' + item.summa.toLocaleString() + ' so\'m</td>' +
            '<td>' + item.kelgan + '</td>' +
            '<td>' + tag + '</td>' +
            '</tr>';
    }
    document.getElementById('history-tbody').innerHTML = histHtml || '<tr><td colspan="6">Hozircha mijozlar tarixi bo\'sh.</td></tr>';
}

document.getElementById('card-free').addEventListener('click', function() { navTo('sec-free'); });
document.getElementById('card-busy').addEventListener('click', function() { navTo('sec-busy'); });
document.getElementById('card-manage').addEventListener('click', function() { navTo('sec-manage'); });
document.getElementById('card-income').addEventListener('click', function() { navTo('sec-income'); });
document.getElementById('card-history').addEventListener('click', function() { navTo('sec-history'); });

document.getElementById('back-free').addEventListener('click', navHome);
document.getElementById('back-busy').addEventListener('click', navHome);
document.getElementById('back-manage').addEventListener('click', navHome);
document.getElementById('back-income').addEventListener('click', navHome);
document.getElementById('back-history').addEventListener('click', navHome);

document.getElementById('btn-book').addEventListener('click', handleBook);
document.getElementById('btn-release').addEventListener('click', handleFree);
document.getElementById('btn-reset').addEventListener('click', resetTotal);

renderAll();
