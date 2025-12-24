const PERIODE = 90;
let dataObat = [];
let grafikData = [];

function tambahObat() {
    const nama = document.getElementById("nama").value.trim();
    const stok = parseInt(document.getElementById("stok").value);
    const harian = parseInt(document.getElementById("harian").value);

    if (!nama || isNaN(stok) || isNaN(harian) || stok < 0 || harian <= 0) {
        alert("Input tidak valid");
        return;
    }

    dataObat.push({ nama, stok, harian });
    alert("Obat berhasil ditambahkan");

    document.getElementById("nama").value = "";
    document.getElementById("stok").value = "";
    document.getElementById("harian").value = "";
}

function jalankanAI() {
    if (dataObat.length === 0) {
        alert("Masukkan data obat terlebih dahulu");
        return;
    }

    const tabel = document.getElementById("tabel");
    const canvas = document.getElementById("grafik");
    const ctx = canvas.getContext("2d");
    const tooltip = document.getElementById("tooltip");

    tabel.innerHTML = `
        <tr>
            <th>Obat</th>
            <th>Stok</th>
            <th>Kebutuhan 90 Hari</th>
            <th>Safety Stock</th>
            <th>Rekomendasi</th>
            <th>Risiko</th>
        </tr>`;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    grafikData = [];

    let maxKebutuhan = 0;

    dataObat.forEach(obat => {
        const fluktuasi = obat.harian * (1 + (Math.random() * 0.4 - 0.2));
        const kebutuhan = fluktuasi * PERIODE;
        maxKebutuhan = Math.max(maxKebutuhan, kebutuhan);

        const safety = kebutuhan * 0.1;
        const total = kebutuhan + safety;
        const rekomendasi = Math.max(Math.ceil(total - obat.stok), 0);

        let risiko, kelas;
        if (obat.stok < kebutuhan * 0.2) {
            risiko = "Tinggi"; kelas = "high";
        } else if (obat.stok < kebutuhan * 0.5) {
            risiko = "Sedang"; kelas = "medium";
        } else {
            risiko = "Rendah"; kelas = "low";
        }

        tabel.innerHTML += `
            <tr>
                <td>${obat.nama}</td>
                <td>${obat.stok}</td>
                <td>${Math.ceil(kebutuhan)}</td>
                <td>${Math.ceil(safety)}</td>
                <td>${rekomendasi}</td>
                <td class="${kelas}">${risiko}</td>
            </tr>`;

        grafikData.push({ nama: obat.nama, nilai: Math.ceil(kebutuhan) });
    });

    gambarSumbu(ctx, canvas, maxKebutuhan);
    gambarBatang(ctx, grafikData, maxKebutuhan);

    canvas.onmousemove = e => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        let tampil = false;

        grafikData.forEach(g => {
            if (mx >= g.x && mx <= g.x + g.w && my >= g.y && my <= g.y + g.h) {
                tooltip.style.left = e.pageX + 10 + "px";
                tooltip.style.top = e.pageY + 10 + "px";
                tooltip.innerHTML = `<strong>${g.nama}</strong><br>Prediksi: ${g.nilai}`;
                tooltip.style.display = "block";
                tampil = true;
            }
        });

        if (!tampil) tooltip.style.display = "none";
    };
}

function gambarSumbu(ctx, canvas, max) {
    ctx.strokeStyle = "#000";
    ctx.beginPath();
    ctx.moveTo(60, 20);
    ctx.lineTo(60, 260);
    ctx.lineTo(canvas.width - 20, 260);
    ctx.stroke();

    ctx.fillStyle = "#000";
    for (let i = 0; i <= 5; i++) {
        const y = 260 - (i * 200 / 5);
        const val = Math.ceil((max / 5) * i);
        ctx.fillText(val, 20, y + 5);
    }
}

function gambarBatang(ctx, data, max) {
    const lebar = 50;
    let x = 90;

    data.forEach(item => {
        const tinggi = max === 0 ? 0 : (item.nilai / max) * 200;
        const y = 260 - tinggi;

        ctx.fillStyle = "#1a237e";
        ctx.fillRect(x, y, lebar, tinggi);

        item.x = x;
        item.y = y;
        item.w = lebar;
        item.h = tinggi;

        ctx.fillStyle = "#000";
        ctx.fillText(item.nama, x, 290);

        x += 90;
    });
}
