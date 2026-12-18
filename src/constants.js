export const PROCESOS_COSTURA = [
  { id: 'p_ges', nombre: 'Gestión y compras', tarifa: 86.54 },
  { id: 'p_pat', nombre: 'Diseño y patronaje', tarifa: 86.54 },
  { id: 'p_cor', nombre: 'Corte', tarifa: 43.27 },
  { id: 'p_con', nombre: 'Confección', tarifa: 58.4 },
  { id: 'p_pla', nombre: 'Planchado', tarifa: 65.45 },
];

export function calcularCostoEnvio(municipio, retiroEnTaller) {
  if (retiroEnTaller || !municipio) return 0;
  const m = municipio.trim().toLowerCase();
  if (m === 'managua' || m === 'ciudad sandino' || m === 'mateare') return 100;
  return 180;
}

export const CATALOGO_MEDIDAS = {
  Mujer: [
    { id: 'm_cuello', nombre: 'Contorno Cuello', tipo: 'normal' },
    { id: 'm_sisa', nombre: 'Contorno Sisa', tipo: 'normal' },
    { id: 'm_busto', nombre: 'Contorno Busto', tipo: 'normal' },
    { id: 'm_cintura', nombre: 'Contorno Cintura', tipo: 'normal' },
    { id: 'm_cadera', nombre: 'Contorno Cadera', tipo: 'normal' },
    { id: 'm_muslo', nombre: 'Contorno Muslo', tipo: 'normal' },
    { id: 'm_rodilla_c', nombre: 'Contorno Rodilla', tipo: 'normal' },
    { id: 'm_ruedo_c', nombre: 'Contorno Ruedo', tipo: 'normal' },
    { id: 'm_hombro', nombre: 'Contorno Hombro', tipo: 'normal' },
    { id: 'm_contorno_adic', nombre: 'Contorno Adicional', tipo: 'adicional' },
    { id: 'm_l_busto', nombre: 'Largo Busto', tipo: 'normal' },
    { id: 'm_l_t_del', nombre: 'Largo T. Delantero', tipo: 'normal' },
    { id: 'm_l_t_tra', nombre: 'Largo T. Trasero', tipo: 'normal' },
    { id: 'm_l_costado', nombre: 'Largo Costado', tipo: 'normal' },
    { id: 'm_l_cadera', nombre: 'Largo Cadera', tipo: 'normal' },
    { id: 'm_l_tiro_tot', nombre: 'Largo Tiro Total', tipo: 'normal' },
    { id: 'm_l_tiro_del', nombre: 'Largo Tiro Delantero', tipo: 'normal' },
    { id: 'm_l_falda', nombre: 'Largo Total de Falda', tipo: 'normal' },
    { id: 'm_l_rodilla', nombre: 'Largo Rodilla', tipo: 'normal' },
    {
      id: 'm_ruedo_opcion',
      nombre: 'Largo Ruedo Pantalón/Short',
      tipo: 'opcion_prenda',
    },
    { id: 'm_largo_adic', nombre: 'Largo Adicional', tipo: 'adicional' },
    { id: 'm_ancho_esp', nombre: 'Ancho Espalda', tipo: 'normal' },
    { id: 'm_l_hombro', nombre: 'Largo Hombro', tipo: 'normal' },
    { id: 'm_a_escote', nombre: 'Ancho Escote', tipo: 'normal' },
    { id: 'm_l_escote', nombre: 'Largo Escote', tipo: 'normal' },
    {
      id: 'm_lmc_p',
      nombre: 'LMC * P (Manga Corta x Puño)',
      tipo: 'manga_doble',
    },
    {
      id: 'm_lm34_p',
      nombre: 'LM3/4 * P (Manga 3/4 x Puño)',
      tipo: 'manga_doble',
    },
    {
      id: 'm_lml_p',
      nombre: 'LML * P (Manga Larga x Puño)',
      tipo: 'manga_doble',
    },
    { id: 'm_sep_busto', nombre: 'Separación Busto', tipo: 'normal' },
    { id: 'm_sep_trasero', nombre: 'Separación Trasero', tipo: 'normal' },
    { id: 'm_eph_pecho', nombre: 'Ancho de Pecho', tipo: 'normal' },
    { id: 'm_eph_esp_baja', nombre: 'Ancho Espalda Baja', tipo: 'normal' },
  ],
  Varon: [
    { id: 'v_cuello', nombre: 'Contorno Cuello', tipo: 'normal' },
    { id: 'v_sisa', nombre: 'Contorno Sisa', tipo: 'normal' },
    { id: 'v_torax', nombre: 'Contorno Tórax', tipo: 'normal' },
    { id: 'v_cintura', nombre: 'Contorno Cintura', tipo: 'normal' },
    { id: 'v_recio', nombre: 'Contorno Recio', tipo: 'normal' },
    { id: 'v_rodilla_c', nombre: 'Contorno Rodilla', tipo: 'normal' },
    { id: 'v_ruedo_c', nombre: 'Contorno Ruedo', tipo: 'normal' },
    { id: 'v_contorno_adic', nombre: 'Contorno Adicional', tipo: 'adicional' },
    { id: 'v_l_t_del', nombre: 'Largo T. Delantero', tipo: 'normal' },
    { id: 'v_l_t_tra', nombre: 'Largo T. Trasero', tipo: 'normal' },
    { id: 'v_l_camisa', nombre: 'Largo Total de Camisa', tipo: 'normal' },
    { id: 'v_l_tiro', nombre: 'Largo Tiro (+ 3 cms)', tipo: 'normal' },
    { id: 'v_l_rodilla', nombre: 'Largo Rodilla', tipo: 'normal' },
    {
      id: 'v_ruedo_opcion',
      nombre: 'Largo Ruedo Pantalón/Short',
      tipo: 'opcion_prenda',
    },
    { id: 'v_largo_adic', nombre: 'Largo Adicional', tipo: 'adicional' },
    { id: 'v_ancho_esp', nombre: 'Ancho Espalda', tipo: 'normal' },
    { id: 'v_l_hombro', nombre: 'Largo Hombro', tipo: 'normal' },
    {
      id: 'v_l_escote_sol',
      nombre: 'Largo Escote para Solapa',
      tipo: 'normal',
    },
    {
      id: 'v_lmc_p',
      nombre: 'LMC * P (Manga Corta x Puño)',
      tipo: 'manga_doble',
    },
    {
      id: 'v_lm34_p',
      nombre: 'LM3/4 * P (Manga 3/4 x Puño)',
      tipo: 'manga_doble',
    },
    {
      id: 'v_lml_p',
      nombre: 'LML * P (Manga Larga x Puño)',
      tipo: 'manga_doble',
    },
    {
      id: 'v_l_ribete_puno',
      nombre: 'Largo de Ribete de puño',
      tipo: 'normal',
    },
  ],
};
