/*
|--------------------------------------------------------------------------
| Referensi elemen
|--------------------------------------------------------------------------
*/

const wrapper = document.querySelector('.wrapper');
const button = document.querySelector('#btn');
const cobaButton = document.querySelector('#coba');

const wrapperBoxes = Array.from(
    wrapper.querySelectorAll('.box')
);

const colorBoxes = Array.from(
    document.querySelectorAll('.color-box')
);

const dropZones = Array.from(
    document.querySelectorAll('.drop-zone')
);

const returnZone = document.querySelector('.return-zone');

const evaluation = document.querySelector('#evaluation');
const evaluationText = evaluation?.querySelector('.evaluation-text');
const evaluationIcon = evaluation?.querySelector('.evaluation-icon');


/*
|--------------------------------------------------------------------------
| Status aplikasi
|--------------------------------------------------------------------------
*/

let rotation = 0;

let draggedColor = null;
let draggedSource = null;

let sedangMemproses = false;
let sudahDievaluasi = false;


/*
|--------------------------------------------------------------------------
| Fungsi bantuan
|--------------------------------------------------------------------------
*/

function isiDropZone(dropZone, color) {
    dropZone.style.backgroundColor = color;
    dropZone.dataset.color = color;
    dropZone.setAttribute('draggable', 'true');
}


function kosongkanDropZone(dropZone) {
    dropZone.style.backgroundColor = 'white';
    delete dropZone.dataset.color;
    dropZone.removeAttribute('draggable');
}


function hapusEfekDragOver() {
    dropZones.forEach((dropZone) => {
        dropZone.classList.remove('drag-over');
    });

    returnZone?.classList.remove('drag-over');
}


function ambilWarnaElemen(element) {
    return getComputedStyle(element).backgroundColor;
}


function tampilkanEvaluasi(jawabanBenar) {
    if (!evaluation) {
        return;
    }

    evaluation.classList.remove(
        'correct',
        'incorrect',
        'show'
    );

    if (jawabanBenar) {
        evaluation.classList.add('correct');

        if (evaluationIcon) {
            evaluationIcon.textContent = '✓';
        }

        if (evaluationText) {
            evaluationText.textContent =
                'Selamat, jawaban kamu benar!';
        }
    } else {
        evaluation.classList.add('incorrect');

        if (evaluationIcon) {
            evaluationIcon.textContent = '✕';
        }

        if (evaluationText) {
            evaluationText.textContent =
                'Jawaban kamu masih salah. Tetap semangat! Kamu dapat mencobanya lagi.';
        }
    }

    void evaluation.offsetWidth;
    evaluation.classList.add('show');

    /*
     * Tombol Coba lagi selalu ditampilkan setelah evaluasi,
     * baik jawaban benar maupun salah.
     */
    cobaButton?.classList.add('show');
}


/*
|--------------------------------------------------------------------------
| Evaluasi jawaban
|--------------------------------------------------------------------------
*/

function evaluasiJawaban() {
    const warnaWrapper = wrapperBoxes.map((box) => {
        return ambilWarnaElemen(box);
    });

    const warnaJawaban = dropZones.map((dropZone) => {
        return ambilWarnaElemen(dropZone);
    });

    const jumlahPutaran =
        ((rotation / 90) % 4 + 4) % 4;

    /*
     * Posisi visual:
     *
     * index 0 = kiri atas
     * index 1 = kanan atas
     * index 2 = kiri bawah
     * index 3 = kanan bawah
     */
    const urutanBerdasarkanRotasi = [
        [0, 1, 2, 3],
        [2, 0, 3, 1],
        [3, 2, 1, 0],
        [1, 3, 0, 2]
    ];

    const urutanWrapperSaatIni =
        urutanBerdasarkanRotasi[jumlahPutaran];

    const jawabanBenar = urutanWrapperSaatIni.every(
        (wrapperIndex, posisiJawaban) => {
            return (
                warnaWrapper[wrapperIndex] ===
                warnaJawaban[posisiJawaban]
            );
        }
    );

    tampilkanEvaluasi(jawabanBenar);

    sudahDievaluasi = true;
    sedangMemproses = false;
    button.disabled = true;
}


/*
|--------------------------------------------------------------------------
| Tombol rotasi dan evaluasi
|--------------------------------------------------------------------------
*/

button.addEventListener('click', () => {
    if (sedangMemproses || sudahDievaluasi) {
        return;
    }

    const semuaWarnaSudahDipindahkan =
        dropZones.every((dropZone) => {
            return Boolean(dropZone.dataset.color);
        });

    if (!semuaWarnaSudahDipindahkan) {
        alert(
            'Belum semua warna dipindahkan ke kotak jawaban.'
        );

        return;
    }

    sedangMemproses = true;
    button.disabled = true;

    rotation += 90;

    let rotasiSelesai = false;

    const selesaikanRotasi = () => {
        if (rotasiSelesai) {
            return;
        }

        rotasiSelesai = true;

        wrapper.removeEventListener(
            'transitionend',
            tanganiTransitionEnd
        );

        evaluasiJawaban();
    };

    const tanganiTransitionEnd = (event) => {
        if (
            event.target === wrapper &&
            event.propertyName === 'transform'
        ) {
            selesaikanRotasi();
        }
    };

    wrapper.addEventListener(
        'transitionend',
        tanganiTransitionEnd
    );

    wrapper.style.transform =
        `rotate(${rotation}deg)`;

    window.setTimeout(selesaikanRotasi, 1200);
});


/*
|--------------------------------------------------------------------------
| Tombol Coba lagi
|--------------------------------------------------------------------------
*/

cobaButton?.addEventListener('click', () => {
    if (sedangMemproses) {
        return;
    }

    sedangMemproses = true;
    cobaButton.disabled = true;

    /*
     * Jumlah putaran acak antara 3 sampai 7 kali.
     */
    const jumlahPutaranAcak =
        Math.floor(Math.random() * 5) + 3;

    const tambahanRotasi =
        jumlahPutaranAcak * 360;

    rotation += tambahanRotasi;

    /*
     * Sembunyikan hasil evaluasi dan tombol Coba lagi
     * ketika permainan baru dimulai.
     */
    evaluation?.classList.remove(
        'show',
        'correct',
        'incorrect'
    );

    cobaButton.classList.remove('show');

    /*
     * Reset semua drop-zone menjadi putih.
     */
    dropZones.forEach((dropZone) => {
        kosongkanDropZone(dropZone);
        dropZone.classList.remove(
            'dragging',
            'drag-over'
        );
    });

    /*
     * Kembalikan seluruh color-box ke color-options
     * dengan animasi.
     */
    colorBoxes.forEach((colorBox, index) => {
        colorBox.classList.remove('returning');

        /*
         * Kotak dibuat terlihat kembali secara berurutan.
         */
        window.setTimeout(() => {
            colorBox.style.visibility = 'visible';

            void colorBox.offsetWidth;
            colorBox.classList.add('returning');

            window.setTimeout(() => {
                colorBox.classList.remove('returning');
            }, 650);
        }, index * 100);
    });

    let rotasiRandomSelesai = false;

    const selesaikanRotasiRandom = () => {
        if (rotasiRandomSelesai) {
            return;
        }

        rotasiRandomSelesai = true;

        wrapper.removeEventListener(
            'transitionend',
            tanganiRotasiRandom
        );

        /*
         * Setelah animasi random selesai,
         * permainan dapat digunakan kembali.
         */
        sudahDievaluasi = false;
        sedangMemproses = false;

        button.disabled = false;
        cobaButton.disabled = false;
    };

    const tanganiRotasiRandom = (event) => {
        if (
            event.target === wrapper &&
            event.propertyName === 'transform'
        ) {
            selesaikanRotasiRandom();
        }
    };

    wrapper.addEventListener(
        'transitionend',
        tanganiRotasiRandom
    );

    wrapper.style.transform =
        `rotate(${rotation}deg)`;

    /*
     * Fallback jika transitionend tidak berjalan.
     */
    window.setTimeout(
        selesaikanRotasiRandom,
        1200
    );
});


/*
|--------------------------------------------------------------------------
| Drag dari color-options
|--------------------------------------------------------------------------
*/

colorBoxes.forEach((colorBox) => {
    colorBox.addEventListener('dragstart', (event) => {
        if (sudahDievaluasi || sedangMemproses) {
            event.preventDefault();
            return;
        }

        draggedColor = colorBox.dataset.color;
        draggedSource = colorBox;

        colorBox.classList.add('dragging');

        event.dataTransfer.setData(
            'text/plain',
            draggedColor
        );

        event.dataTransfer.effectAllowed = 'move';
    });

    colorBox.addEventListener('dragend', () => {
        colorBox.classList.remove('dragging');

        hapusEfekDragOver();

        draggedColor = null;
        draggedSource = null;
    });
});


/*
|--------------------------------------------------------------------------
| Drop-zone
|--------------------------------------------------------------------------
*/

dropZones.forEach((dropZone) => {
    dropZone.addEventListener('dragover', (event) => {
        if (sudahDievaluasi || sedangMemproses) {
            return;
        }

        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';

        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (event) => {
        event.preventDefault();

        if (
            sudahDievaluasi ||
            sedangMemproses ||
            !draggedSource
        ) {
            return;
        }

        dropZone.classList.remove('drag-over');

        const color =
            event.dataTransfer.getData('text/plain');

        if (!color) {
            return;
        }

        /*
         * Warna berasal dari color-options.
         */
        if (draggedSource.classList.contains('color-box')) {
            if (dropZone.dataset.color) {
                alert(
                    'Kotak tujuan sudah terisi. Pilih kotak kosong atau pindahkan warna yang sudah ada.'
                );

                return;
            }

            isiDropZone(dropZone, color);
            draggedSource.style.visibility = 'hidden';
        }

        /*
         * Warna berasal dari drop-zone lain.
         */
        else if (
            draggedSource.classList.contains('drop-zone')
        ) {
            if (draggedSource === dropZone) {
                return;
            }

            const warnaTujuan = dropZone.dataset.color;

            if (warnaTujuan) {
                isiDropZone(
                    draggedSource,
                    warnaTujuan
                );

                isiDropZone(
                    dropZone,
                    color
                );
            } else {
                isiDropZone(dropZone, color);
                kosongkanDropZone(draggedSource);
            }
        }

        draggedColor = null;
        draggedSource = null;
    });

    dropZone.addEventListener('dragstart', (event) => {
        if (
            sudahDievaluasi ||
            sedangMemproses ||
            !dropZone.dataset.color
        ) {
            event.preventDefault();
            return;
        }

        draggedColor = dropZone.dataset.color;
        draggedSource = dropZone;

        dropZone.classList.add('dragging');

        event.dataTransfer.setData(
            'text/plain',
            draggedColor
        );

        event.dataTransfer.effectAllowed = 'move';
    });

    dropZone.addEventListener('dragend', () => {
        dropZone.classList.remove('dragging');

        hapusEfekDragOver();

        draggedColor = null;
        draggedSource = null;
    });
});


/*
|--------------------------------------------------------------------------
| Mengembalikan warna ke color-options
|--------------------------------------------------------------------------
*/

returnZone.addEventListener('dragover', (event) => {
    if (sudahDievaluasi || sedangMemproses) {
        return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';

    returnZone.classList.add('drag-over');
});

returnZone.addEventListener('dragleave', () => {
    returnZone.classList.remove('drag-over');
});

returnZone.addEventListener('drop', (event) => {
    event.preventDefault();

    returnZone.classList.remove('drag-over');

    if (
        sudahDievaluasi ||
        sedangMemproses ||
        !draggedSource?.classList.contains('drop-zone')
    ) {
        return;
    }

    const color =
        event.dataTransfer.getData('text/plain');

    const originalColorBox = document.querySelector(
        `.color-box[data-color="${color}"]`
    );

    if (originalColorBox) {
        originalColorBox.style.visibility = 'visible';

        originalColorBox.classList.remove('returning');
        void originalColorBox.offsetWidth;
        originalColorBox.classList.add('returning');

        window.setTimeout(() => {
            originalColorBox.classList.remove('returning');
        }, 650);
    }

    kosongkanDropZone(draggedSource);

    draggedColor = null;
    draggedSource = null;
});