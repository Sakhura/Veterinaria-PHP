/**
 * VetSystem Pro — app.js
 * Arquitectura modular IIFE: cada módulo expone solo la API que otros necesitan.
 * Compatible con cualquier navegador moderno (ES2020+).
 */

'use strict';

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Configuración
   ═══════════════════════════════════════════════════════════════ */
const Config = (() => {
  const BASE = 'php/api.php';
  return {
    url: (action) => `${BASE}?action=${action}`,
    postUrl: BASE,
  };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Estado global de la aplicación
   ═══════════════════════════════════════════════════════════════ */
const AppState = (() => {
  let _atenciones = [];
  let _filtered   = [];
  let _editId     = null;
  let _deleteId   = null;
  let _refs = {
    pacientes:     [],
    veterinarios:  [],
    especialidades:[],
    actividades:   [],
    destinos:      [],
  };

  return {
    getAtenciones:    ()    => _atenciones,
    setAtenciones:    (arr) => { _atenciones = arr; _filtered = [...arr]; },
    getFiltered:      ()    => _filtered,
    setFiltered:      (arr) => { _filtered = arr; },
    getEditId:        ()    => _editId,
    setEditId:        (id)  => { _editId = id; },
    getDeleteId:      ()    => _deleteId,
    setDeleteId:      (id)  => { _deleteId = id; },
    getRefs:          ()    => _refs,
    setRef:           (key, arr) => { _refs[key] = arr; },
  };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: API — wrapper fetch
   ═══════════════════════════════════════════════════════════════ */
const API = (() => {
  async function request(url, method = 'GET', body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(url, opts);
    const data = await res.json();

    if (!res.ok) {
      const msg = data?.error || `Error HTTP ${res.status}`;
      throw new Error(msg);
    }
    return data;
  }

  return {
    getAtenciones:    ()       => request(Config.url('atenciones')),
    getPacientes:     ()       => request(Config.url('pacientes')),
    getVeterinarios:  ()       => request(Config.url('veterinarios')),
    getEspecialidades:()       => request(Config.url('especialidades')),
    getActividades:   ()       => request(Config.url('actividades')),
    getDestinos:      ()       => request(Config.url('destinos')),
    crearAtencion:    (data)   => request(Config.postUrl, 'POST',   data),
    actualizarAtencion:(id, d) => request(`${Config.postUrl}?id=${id}`, 'PUT', d),
    eliminarAtencion: (id)     => request(`${Config.postUrl}?id=${id}`, 'DELETE'),
  };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Loader (spinner de carga)
   ═══════════════════════════════════════════════════════════════ */
const Loader = (() => {
  const el = () => document.getElementById('loader');
  return {
    show: () => el()?.removeAttribute('hidden'),
    hide: () => el()?.setAttribute('hidden', ''),
  };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Toast — notificaciones flotantes
   ═══════════════════════════════════════════════════════════════ */
const Toast = (() => {
  const DURATION = 4200;

  function show(message, type = 'success') {
    const wrap = document.getElementById('toastWrap');
    if (!wrap) return;

    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };

    const t = document.createElement('div');
    t.className = `toast toast--${type}`;
    t.setAttribute('role', 'alert');
    t.innerHTML = `
      <span class="toast__icon">${icons[type] ?? 'ℹ'}</span>
      <span class="toast__msg">${message}</span>
      <button class="toast__close" aria-label="Cerrar notificación">✕</button>`;

    t.querySelector('.toast__close').addEventListener('click', () => dismiss(t));
    wrap.prepend(t);

    // Forzar reflow para disparar la animación CSS
    t.getBoundingClientRect();
    t.classList.add('toast--visible');

    setTimeout(() => dismiss(t), DURATION);
  }

  function dismiss(el) {
    el.classList.remove('toast--visible');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
  }

  return { show };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Modal — apertura/cierre
   ═══════════════════════════════════════════════════════════════ */
const Modal = (() => {
  const overlay = () => document.getElementById('overlay');

  function open(modalId) {
    const m = document.getElementById(modalId);
    if (!m) return;
    m.removeAttribute('hidden');
    m.classList.add('is-open');
    overlay()?.classList.add('is-open');
    overlay()?.removeAttribute('aria-hidden');
    // Foco al primer elemento focusable
    const first = m.querySelector('button, input, select, textarea');
    first?.focus();
  }

  function close(modalId) {
    const m = document.getElementById(modalId);
    if (!m) return;
    m.classList.remove('is-open');
    overlay()?.classList.remove('is-open');
    overlay()?.setAttribute('aria-hidden', 'true');
    setTimeout(() => m.setAttribute('hidden', ''), 280);
  }

  function closeAll() {
    document.querySelectorAll('.modal.is-open').forEach(m => {
      m.classList.remove('is-open');
      setTimeout(() => m.setAttribute('hidden', ''), 280);
    });
    overlay()?.classList.remove('is-open');
    overlay()?.setAttribute('aria-hidden', 'true');
  }

  return { open, close, closeAll };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Helpers de formato
   ═══════════════════════════════════════════════════════════════ */
const Fmt = (() => {
  const ESPECIES_EMOJI = {
    Perro:   '🐶', Gato: '🐱', Ave: '🐦',
    Reptil:  '🦎', Conejo: '🐰', Hamster: '🐹', Otro: '🐾',
  };

  const DESTINO_CLASS = {
    'Alta médica':      'badge--ok',
    'Hospitalización':  'badge--err',
    'Observación':      'badge--warn',
    'Traslado':         'badge--info',
    'Cirugía':          'badge--purple',
    'Fallecido':        'badge--dark',
  };

  function fecha(str) {
    if (!str) return '<span class="muted">—</span>';
    const [y, m, d] = str.split('-');
    return `${d}-${m}-${y}`;
  }

  function especie(nombre) {
    const emoji = ESPECIES_EMOJI[nombre] ?? '🐾';
    return `<span title="${nombre}">${emoji} ${nombre}</span>`;
  }

  function destino(nombre) {
    const cls = DESTINO_CLASS[nombre] ?? 'badge--info';
    return `<span class="badge ${cls}">${nombre}</span>`;
  }

  function truncar(texto, max = 40) {
    if (!texto) return '—';
    return texto.length > max
      ? `<span title="${texto}">${texto.slice(0, max)}…</span>`
      : texto;
  }

  return { fecha, especie, destino, truncar };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Tabla — renderizado de filas
   ═══════════════════════════════════════════════════════════════ */
const Tabla = (() => {
  function render(data) {
    const tbody = document.getElementById('cuerpoTabla');
    const vacío = document.getElementById('estadoVacio');
    const conteo = document.getElementById('conteo');
    if (!tbody) return;

    conteo.textContent = `${data.length} registro${data.length !== 1 ? 's' : ''}`;

    if (data.length === 0) {
      tbody.innerHTML = '';
      vacío?.removeAttribute('hidden');
      return;
    }

    vacío?.setAttribute('hidden', '');

    tbody.innerHTML = data.map(a => `
      <tr data-id="${a.id}">
        <td>${Fmt.fecha(a.fecha_ingreso)}</td>
        <td>
          <strong>${a.paciente}</strong>
          <br><small class="muted">${a.propietario}</small>
        </td>
        <td>${Fmt.especie(a.especie)}</td>
        <td>${a.veterinario}</td>
        <td>${a.especialidad}</td>
        <td>${a.actividad}</td>
        <td>${Fmt.truncar(a.diagnostico)}</td>
        <td>${Fmt.destino(a.destino)}</td>
        <td>${Fmt.fecha(a.fecha_alta)}</td>
        <td>
          <div class="action-btns">
            <button class="icon-btn icon-btn--edit"
                    data-id="${a.id}"
                    aria-label="Editar atención de ${a.paciente}"
                    title="Editar">✏</button>
            <button class="icon-btn icon-btn--delete"
                    data-id="${a.id}"
                    aria-label="Eliminar atención de ${a.paciente}"
                    title="Eliminar">🗑</button>
          </div>
        </td>
      </tr>`).join('');

    // Delegar eventos de click en los botones de la tabla
    tbody.querySelectorAll('.icon-btn--edit').forEach(btn => {
      btn.addEventListener('click', () => Acciones.editar(Number(btn.dataset.id)));
    });
    tbody.querySelectorAll('.icon-btn--delete').forEach(btn => {
      btn.addEventListener('click', () => Acciones.confirmarEliminar(Number(btn.dataset.id)));
    });
  }

  return { render };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Stats — tarjetas de resumen
   ═══════════════════════════════════════════════════════════════ */
const Stats = (() => {
  function update() {
    const all = AppState.getAtenciones();
    const pacientesUnicos = new Set(all.map(a => a.id_paciente)).size;
    const vetsActivos     = new Set(all.map(a => a.id_veterinario)).size;
    const hospitalizados  = all.filter(a =>
      a.destino?.toLowerCase().includes('hospital')).length;

    document.getElementById('statTotal').textContent      = all.length;
    document.getElementById('statPacientes').textContent  = pacientesUnicos;
    document.getElementById('statVets').textContent       = vetsActivos;
    document.getElementById('statHosp').textContent       = hospitalizados;
  }

  return { update };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Filtros
   ═══════════════════════════════════════════════════════════════ */
const Filtros = (() => {
  function aplicar() {
    const texto  = document.getElementById('busqueda')?.value.toLowerCase().trim() ?? '';
    const especie = document.getElementById('filtroEspecie')?.value ?? '';
    const fecha  = document.getElementById('filtroFecha')?.value ?? '';

    const filtrado = AppState.getAtenciones().filter(a => {
      const coincideTexto = !texto || [
        a.paciente, a.propietario, a.veterinario,
        a.especialidad, a.actividad, a.diagnostico, a.destino,
      ].some(campo => campo?.toLowerCase().includes(texto));

      const coincideEspecie = !especie || a.especie === especie;
      const coincideFecha   = !fecha   || a.fecha_ingreso === fecha;

      return coincideTexto && coincideEspecie && coincideFecha;
    });

    AppState.setFiltered(filtrado);
    Tabla.render(filtrado);
  }

  function limpiar() {
    document.getElementById('busqueda').value     = '';
    document.getElementById('filtroEspecie').value = '';
    document.getElementById('filtroFecha').value  = '';
    AppState.setFiltered([...AppState.getAtenciones()]);
    Tabla.render(AppState.getAtenciones());
  }

  return { aplicar, limpiar };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Formulario — gestión del modal de alta/edición
   ═══════════════════════════════════════════════════════════════ */
const Formulario = (() => {
  // ── Poblar selects con datos de referencia ──────────────────
  function poblarSelects() {
    const refs = AppState.getRefs();

    _poblar('idPaciente', refs.pacientes,
      p => ({ value: p.id, label: `${p.nombre} (${p.especie})` }));

    _poblar('idVeterinario', refs.veterinarios,
      v => ({ value: v.id, label: `${v.nombre} ${v.apellido} — ${v.especialidad_principal ?? ''}` }));

    _poblar('idEspecialidad', refs.especialidades,
      e => ({ value: e.id, label: e.nombre }));

    _poblar('idActividad', refs.actividades,
      a => ({ value: a.id, label: a.nombre }));

    _poblar('idDestino', refs.destinos,
      d => ({ value: d.id, label: d.nombre }));
  }

  function _poblar(selectId, items, mapper) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const current = sel.value;
    // Conservar opción placeholder
    const placeholder = sel.querySelector('option[value=""]')?.outerHTML ?? '';
    sel.innerHTML = placeholder + items.map(item => {
      const { value, label } = mapper(item);
      return `<option value="${value}">${label}</option>`;
    }).join('');
    if (current) sel.value = current;
  }

  // ── Actualizar displays de especie y propietario ─────────────
  function actualizarDisplayPaciente() {
    const id = Number(document.getElementById('idPaciente')?.value);
    const paciente = AppState.getRefs().pacientes.find(p => p.id === id);

    document.getElementById('especieDisplay').textContent =
      paciente ? `${paciente.especie}${paciente.raza ? ` — ${paciente.raza}` : ''}` : '—';

    document.getElementById('propietarioDisplay').textContent =
      paciente
        ? `${paciente.propietario}${paciente.telefono ? ` · ${paciente.telefono}` : ''}`
        : '—';
  }

  // ── Resetear el formulario ───────────────────────────────────
  function resetear() {
    document.getElementById('formAtencion')?.reset();
    document.getElementById('atencionId').value = '';
    document.getElementById('especieDisplay').textContent = '—';
    document.getElementById('propietarioDisplay').textContent = '—';
    document.getElementById('modalTitulo').textContent = 'Nueva Atención';
    document.getElementById('textoGuardar').textContent = 'Guardar Atención';
    // Limpiar errores de validación
    document.querySelectorAll('.input--error').forEach(el =>
      el.classList.remove('input--error'));
    document.querySelectorAll('.form-error').forEach(el => el.remove());
  }

  // ── Cargar datos para edición ────────────────────────────────
  function cargarParaEdicion(atencion) {
    resetear();
    document.getElementById('atencionId').value       = atencion.id;
    document.getElementById('fechaIngreso').value     = atencion.fecha_ingreso;
    document.getElementById('fechaAlta').value        = atencion.fecha_alta ?? '';
    document.getElementById('idPaciente').value       = atencion.id_paciente;
    document.getElementById('idVeterinario').value    = atencion.id_veterinario;
    document.getElementById('idEspecialidad').value   = atencion.id_especialidad;
    document.getElementById('idActividad').value      = atencion.id_actividad;
    document.getElementById('idDestino').value        = atencion.id_destino;
    document.getElementById('diagnostico').value      = atencion.diagnostico;
    document.getElementById('modalTitulo').textContent  = 'Editar Atención';
    document.getElementById('textoGuardar').textContent = 'Actualizar Atención';
    actualizarDisplayPaciente();
  }

  // ── Validación ───────────────────────────────────────────────
  function validar() {
    const requeridos = [
      { id: 'fechaIngreso',   label: 'Fecha de ingreso' },
      { id: 'idPaciente',     label: 'Paciente' },
      { id: 'idVeterinario',  label: 'Veterinario' },
      { id: 'idEspecialidad', label: 'Especialidad' },
      { id: 'idActividad',    label: 'Actividad' },
      { id: 'idDestino',      label: 'Destino' },
      { id: 'diagnostico',    label: 'Diagnóstico' },
    ];

    let valido = true;
    // Limpiar errores previos
    document.querySelectorAll('.input--error').forEach(el => el.classList.remove('input--error'));
    document.querySelectorAll('.form-error').forEach(el => el.remove());

    requeridos.forEach(({ id, label }) => {
      const el = document.getElementById(id);
      if (!el?.value?.trim()) {
        el?.classList.add('input--error');
        const err = document.createElement('span');
        err.className = 'form-error';
        err.textContent = `${label} es requerido`;
        el?.insertAdjacentElement('afterend', err);
        valido = false;
      }
    });

    return valido;
  }

  // ── Obtener datos del formulario ─────────────────────────────
  function obtenerDatos() {
    return {
      id_paciente:      Number(document.getElementById('idPaciente').value),
      id_veterinario:   Number(document.getElementById('idVeterinario').value),
      id_especialidad:  Number(document.getElementById('idEspecialidad').value),
      id_actividad:     Number(document.getElementById('idActividad').value),
      id_destino:       Number(document.getElementById('idDestino').value),
      fecha_ingreso:    document.getElementById('fechaIngreso').value,
      fecha_alta:       document.getElementById('fechaAlta').value || '',
      diagnostico:      document.getElementById('diagnostico').value.trim(),
    };
  }

  return {
    poblarSelects,
    actualizarDisplayPaciente,
    resetear,
    cargarParaEdicion,
    validar,
    obtenerDatos,
  };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Exportación CSV
   ═══════════════════════════════════════════════════════════════ */
const Exportar = (() => {
  function toCSV() {
    const data = AppState.getFiltered();
    if (data.length === 0) {
      Toast.show('No hay registros para exportar.', 'warning');
      return;
    }

    const headers = [
      'ID','Fecha Ingreso','Paciente','Especie','Propietario',
      'Veterinario','Especialidad','Actividad','Diagnóstico','Destino','Fecha Alta',
    ];

    const filas = data.map(a => [
      a.id,
      a.fecha_ingreso,
      a.paciente,
      a.especie,
      a.propietario,
      a.veterinario,
      a.especialidad,
      a.actividad,
      `"${(a.diagnostico ?? '').replace(/"/g, '""')}"`,
      a.destino,
      a.fecha_alta ?? '',
    ].join(','));

    // BOM UTF-8 para compatibilidad con Excel
    const csv = '\uFEFF' + [headers.join(','), ...filas].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    const hoy  = new Date().toISOString().slice(0, 10);

    a.href = url;
    a.download = `atenciones_vetsystem_${hoy}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    Toast.show(`CSV exportado con ${data.length} registros.`, 'success');
  }

  return { toCSV };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Acciones — CRUD coordinado
   ═══════════════════════════════════════════════════════════════ */
const Acciones = (() => {
  // ── Cargar todas las atenciones ──────────────────────────────
  async function cargarAtenciones() {
    Loader.show();
    try {
      const data = await API.getAtenciones();
      AppState.setAtenciones(data);
      Tabla.render(data);
      Stats.update();
    } catch (e) {
      Toast.show(`Error al cargar atenciones: ${e.message}`, 'error');
    } finally {
      Loader.hide();
    }
  }

  // ── Guardar (crear o actualizar) ─────────────────────────────
  async function guardar(e) {
    e.preventDefault();
    if (!Formulario.validar()) return;

    const datos = Formulario.obtenerDatos();
    const editId = AppState.getEditId();
    const btnGuardar = document.getElementById('btnGuardar');

    btnGuardar.disabled = true;
    btnGuardar.textContent = 'Guardando…';

    try {
      if (editId) {
        await API.actualizarAtencion(editId, datos);
        Toast.show('Atención actualizada correctamente.', 'success');
      } else {
        await API.crearAtencion(datos);
        Toast.show('Atención registrada correctamente.', 'success');
      }
      Modal.close('modalAtencion');
      AppState.setEditId(null);
      await cargarAtenciones();
    } catch (err) {
      Toast.show(`Error: ${err.message}`, 'error');
    } finally {
      btnGuardar.disabled = false;
      document.getElementById('textoGuardar').textContent =
        editId ? 'Actualizar Atención' : 'Guardar Atención';
    }
  }

  // ── Abrir modal de edición ───────────────────────────────────
  function editar(id) {
    const atencion = AppState.getAtenciones().find(a => a.id === id);
    if (!atencion) {
      Toast.show('Registro no encontrado.', 'error');
      return;
    }
    AppState.setEditId(id);
    Formulario.cargarParaEdicion(atencion);
    Modal.open('modalAtencion');
  }

  // ── Confirmar eliminación ────────────────────────────────────
  function confirmarEliminar(id) {
    const atencion = AppState.getAtenciones().find(a => a.id === id);
    if (!atencion) return;

    AppState.setDeleteId(id);
    const msg = document.getElementById('confirmMsg');
    if (msg) {
      msg.innerHTML = `¿Eliminar la atención de <strong>${atencion.paciente}</strong> ` +
        `del ${Fmt.fecha(atencion.fecha_ingreso)}? Esta acción no se puede deshacer.`;
    }
    Modal.open('modalConfirmar');
  }

  // ── Ejecutar eliminación ─────────────────────────────────────
  async function eliminar() {
    const id = AppState.getDeleteId();
    if (!id) return;

    const btnElim = document.getElementById('btnConfirmarElim');
    btnElim.disabled = true;
    btnElim.textContent = 'Eliminando…';

    try {
      await API.eliminarAtencion(id);
      Modal.close('modalConfirmar');
      AppState.setDeleteId(null);
      Toast.show('Atención eliminada.', 'success');
      await cargarAtenciones();
    } catch (err) {
      Toast.show(`Error al eliminar: ${err.message}`, 'error');
    } finally {
      btnElim.disabled = false;
      btnElim.textContent = 'Eliminar';
    }
  }

  return { cargarAtenciones, guardar, editar, confirmarEliminar, eliminar };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: Reloj en tiempo real
   ═══════════════════════════════════════════════════════════════ */
const Reloj = (() => {
  function actualizar() {
    const el = document.getElementById('reloj');
    if (!el) return;
    const ahora = new Date();
    el.textContent = ahora.toLocaleTimeString('es-CL', {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
  }

  function init() {
    actualizar();
    setInterval(actualizar, 1000);
  }

  return { init };
})();

/* ═══════════════════════════════════════════════════════════════
   MÓDULO: App — inicialización y binding de eventos
   ═══════════════════════════════════════════════════════════════ */
const App = (() => {
  // ── Cargar datos de referencia en paralelo ───────────────────
  async function cargarReferencias() {
    const [pac, vets, esp, act, dest] = await Promise.all([
      API.getPacientes(),
      API.getVeterinarios(),
      API.getEspecialidades(),
      API.getActividades(),
      API.getDestinos(),
    ]);
    AppState.setRef('pacientes',      pac);
    AppState.setRef('veterinarios',   vets);
    AppState.setRef('especialidades', esp);
    AppState.setRef('actividades',    act);
    AppState.setRef('destinos',       dest);
  }

  // ── Binding de todos los eventos del UI ─────────────────────
  function bindEventos() {
    // Botón nueva atención
    document.getElementById('btnNuevaAtencion')
      ?.addEventListener('click', () => {
        AppState.setEditId(null);
        Formulario.resetear();
        Modal.open('modalAtencion');
      });

    // Cerrar modal de atención
    ['btnCerrarModal', 'btnCancelarForm'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => {
        Modal.close('modalAtencion');
        AppState.setEditId(null);
      });
    });

    // Submit del formulario
    document.getElementById('formAtencion')
      ?.addEventListener('submit', Acciones.guardar);

    // Cambio de paciente → actualizar displays
    document.getElementById('idPaciente')
      ?.addEventListener('change', Formulario.actualizarDisplayPaciente);

    // Modal de confirmación de eliminación
    document.getElementById('btnConfirmarElim')
      ?.addEventListener('click', Acciones.eliminar);
    ['btnCerrarConfirmar', 'btnCancelarElim'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', () => {
        Modal.close('modalConfirmar');
        AppState.setDeleteId(null);
      });
    });

    // Cerrar modales al hacer clic en el overlay
    document.getElementById('overlay')
      ?.addEventListener('click', Modal.closeAll);

    // Cerrar con tecla Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') Modal.closeAll();
    });

    // Filtros — en tiempo real para búsqueda, instantáneo para selects
    document.getElementById('busqueda')
      ?.addEventListener('input', Filtros.aplicar);
    document.getElementById('filtroEspecie')
      ?.addEventListener('change', Filtros.aplicar);
    document.getElementById('filtroFecha')
      ?.addEventListener('change', Filtros.aplicar);

    // Botón limpiar filtros
    document.getElementById('btnLimpiar')
      ?.addEventListener('click', Filtros.limpiar);

    // Exportar CSV
    document.getElementById('btnExportar')
      ?.addEventListener('click', Exportar.toCSV);
  }

  // ── Punto de entrada ─────────────────────────────────────────
  async function init() {
    Reloj.init();

    Loader.show();
    try {
      await cargarReferencias();
      Formulario.poblarSelects();
      await Acciones.cargarAtenciones();
    } catch (err) {
      Toast.show(
        'No se pudo conectar con el servidor. Verifica que XAMPP esté activo.',
        'error'
      );
      console.error('[VetSystem] Error de inicialización:', err);
    } finally {
      Loader.hide();
    }

    bindEventos();
  }

  return { init };
})();

/* ═══════════════════════════════════════════════════════════════
   ARRANQUE — esperar a que el DOM esté listo
   ═══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', App.init);
