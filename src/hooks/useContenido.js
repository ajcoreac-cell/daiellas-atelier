import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../supabaseClient';

export function useContenido() {
  const [contenido, setContenido] = useState({});
  const [campos, setCampos] = useState([]);
  const [cargando, setCargando] = useState(true);

  const recargarContenido = useCallback(async () => {
    setCargando(true);
    const { data, error } = await supabase
      .from('config_contenido')
      .select('*')
      .order('seccion', { ascending: true })
      .order('orden', { ascending: true });

    if (!error && data) {
      setCampos(data);
      const mapa = {};
      data.forEach((item) => {
        mapa[item.clave] = item.valor;
      });
      setContenido(mapa);
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    recargarContenido();
  }, [recargarContenido]);

  return { contenido, campos, cargando, recargarContenido };
}
