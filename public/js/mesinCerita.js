export function buatStatus(indeksBagian = 0) {
  return {
    status: 'putar',
    indeksBagian,
    benar: null
  };
}

export function tampilkanSoal(state) {
  if (state.status !== 'putar') return state;
  return { ...state, status: 'jeda' };
}

export function periksaJawaban(state, soal, pilihanId) {
  if (state.status !== 'jeda') return state;
  return {
    ...state,
    status: 'penjelasan',
    benar: pilihanId === soal.jawaban
  };
}

export function cobaLagi(state) {
  if (state.status !== 'penjelasan' || state.benar) return state;
  return { ...state, status: 'jeda', benar: null };
}

export function lanjut(state, jumlahBagian) {
  if (state.status !== 'penjelasan' || !state.benar) return state;
  if (state.indeksBagian + 1 >= jumlahBagian) {
    return { ...state, status: 'selesai' };
  }
  return {
    status: 'putar',
    indeksBagian: state.indeksBagian + 1,
    benar: null
  };
}
