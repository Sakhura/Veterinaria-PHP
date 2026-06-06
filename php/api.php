<?php
/**
 * VetSystem Pro — API REST
 *
 * RUTAS DISPONIBLES
 * ─────────────────────────────────────────────────────────────
 * GET  ?action=atenciones    → Lista completa con JOINs
 * GET  ?action=pacientes     → Lista de mascotas
 * GET  ?action=veterinarios  → Lista de veterinarios activos
 * GET  ?action=especialidades→ Lista de especialidades
 * GET  ?action=actividades   → Lista de actividades clínicas
 * GET  ?action=destinos      → Lista de destinos de paciente
 *
 * POST   body JSON            → Crear nueva atención
 * PUT    body JSON + {id}     → Actualizar atención existente
 * DELETE body JSON {id}       → Eliminar atención
 * ─────────────────────────────────────────────────────────────
 */

// — Cabeceras —
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Responder a preflight CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$conn   = getConnection();

// Leer cuerpo JSON para métodos de escritura
$body = [];
if (in_array($method, ['POST', 'PUT', 'DELETE'])) {
    $raw  = file_get_contents('php://input');
    $body = json_decode($raw, true) ?? [];
}

// ─── Router ───────────────────────────────────────────────────
try {
    match ($method) {
        'GET'    => handleGet($conn, $action),
        'POST'   => handlePost($conn, $body),
        'PUT'    => handlePut($conn, $body),
        'DELETE' => handleDelete($conn, $body),
        default  => respond(405, ['error' => 'Método no permitido']),
    };
} catch (Throwable $e) {
    respond(500, ['error' => true, 'message' => $e->getMessage()]);
}

$conn->close();


// ─────────────────────────────────────────────────────────────
// GET — Consultas de lectura
// ─────────────────────────────────────────────────────────────
function handleGet(mysqli $conn, string $action): void
{
    switch ($action) {
        // Atenciones con JOIN completo a todas las tablas de referencia
        case 'atenciones':
            $sql = "
                SELECT
                    a.id,
                    a.fecha_ingreso,
                    a.fecha_alta,
                    a.diagnostico,
                    a.id_paciente,
                    a.id_veterinario,
                    a.id_especialidad,
                    a.id_actividad,
                    a.id_destino,
                    p.nombre_mascota              AS paciente,
                    p.especie,
                    CONCAT(v.nombre,' ',v.apellido) AS veterinario,
                    e.nombre                      AS especialidad,
                    ac.nombre                     AS actividad,
                    d.nombre                      AS destino,
                    CONCAT(pr.nombre,' ',pr.apellido) AS propietario
                FROM atenciones a
                INNER JOIN pacientes          p  ON a.id_paciente     = p.id
                INNER JOIN propietarios       pr ON p.id_propietario  = pr.id
                INNER JOIN veterinarios       v  ON a.id_veterinario  = v.id
                INNER JOIN especialidades     e  ON a.id_especialidad = e.id
                INNER JOIN actividades_clinicas ac ON a.id_actividad  = ac.id
                INNER JOIN destino_paciente   d  ON a.id_destino      = d.id
                ORDER BY a.fecha_ingreso DESC, a.id DESC";
            respond(200, fetchAll($conn->query($sql)));
            break;

        // Lista de mascotas con nombre del propietario
        case 'pacientes':
            $sql = "
                SELECT
                    p.id,
                    p.nombre_mascota  AS nombre,
                    p.especie,
                    p.raza,
                    p.edad,
                    CONCAT(pr.nombre,' ',pr.apellido) AS propietario,
                    pr.telefono
                FROM pacientes p
                INNER JOIN propietarios pr ON p.id_propietario = pr.id
                ORDER BY p.nombre_mascota";
            respond(200, fetchAll($conn->query($sql)));
            break;

        case 'veterinarios':
            $r = $conn->query("SELECT * FROM veterinarios WHERE activo = 1 ORDER BY apellido");
            respond(200, fetchAll($r));
            break;

        case 'especialidades':
            $r = $conn->query("SELECT * FROM especialidades ORDER BY nombre");
            respond(200, fetchAll($r));
            break;

        case 'actividades':
            $r = $conn->query("SELECT * FROM actividades_clinicas ORDER BY nombre");
            respond(200, fetchAll($r));
            break;

        case 'destinos':
            $r = $conn->query("SELECT * FROM destino_paciente ORDER BY nombre");
            respond(200, fetchAll($r));
            break;

        default:
            respond(400, ['error' => "Acción GET desconocida: '$action'"]);
    }
}

// ─────────────────────────────────────────────────────────────
// POST — Crear nueva atención
// ─────────────────────────────────────────────────────────────
function handlePost(mysqli $conn, array $data): void
{
    validateRequired($data, ['id_paciente','id_veterinario','id_especialidad',
                             'id_actividad','id_destino','fecha_ingreso','diagnostico']);

    // NULLIF convierte cadena vacía en NULL para fecha opcional
    $sql = "
        INSERT INTO atenciones
            (id_paciente, id_veterinario, id_especialidad,
             id_actividad, id_destino, fecha_ingreso, fecha_alta, diagnostico)
        VALUES (?, ?, ?, ?, ?, ?, NULLIF(?,''), ?)";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param(
        'iiiiisss',
        $data['id_paciente'],
        $data['id_veterinario'],
        $data['id_especialidad'],
        $data['id_actividad'],
        $data['id_destino'],
        $data['fecha_ingreso'],
        $data['fecha_alta'],
        $data['diagnostico']
    );

    if (!$stmt->execute()) {
        throw new RuntimeException('Error al insertar: ' . $stmt->error);
    }

    $newId = $conn->insert_id;
    $stmt->close();

    respond(201, ['success' => true, 'id' => $newId, 'message' => 'Atención registrada']);
}

// ─────────────────────────────────────────────────────────────
// PUT — Actualizar atención existente
// ─────────────────────────────────────────────────────────────
function handlePut(mysqli $conn, array $data): void
{
    if (empty($data['id'])) {
        respond(400, ['error' => 'Campo requerido: id']);
        return;
    }

    validateRequired($data, ['id_paciente','id_veterinario','id_especialidad',
                             'id_actividad','id_destino','fecha_ingreso','diagnostico']);

    $sql = "
        UPDATE atenciones SET
            id_paciente     = ?,
            id_veterinario  = ?,
            id_especialidad = ?,
            id_actividad    = ?,
            id_destino      = ?,
            fecha_ingreso   = ?,
            fecha_alta      = NULLIF(?,''),
            diagnostico     = ?
        WHERE id = ?";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param(
        'iiiiisssi',
        $data['id_paciente'],
        $data['id_veterinario'],
        $data['id_especialidad'],
        $data['id_actividad'],
        $data['id_destino'],
        $data['fecha_ingreso'],
        $data['fecha_alta'],
        $data['diagnostico'],
        $data['id']
    );

    if (!$stmt->execute()) {
        throw new RuntimeException('Error al actualizar: ' . $stmt->error);
    }

    $stmt->close();
    respond(200, ['success' => true, 'message' => 'Atención actualizada']);
}

// ─────────────────────────────────────────────────────────────
// DELETE — Eliminar atención
// ─────────────────────────────────────────────────────────────
function handleDelete(mysqli $conn, array $data): void
{
    if (empty($data['id'])) {
        respond(400, ['error' => 'Campo requerido: id']);
        return;
    }

    $stmt = $conn->prepare("DELETE FROM atenciones WHERE id = ?");
    $stmt->bind_param('i', $data['id']);

    if (!$stmt->execute()) {
        throw new RuntimeException('Error al eliminar: ' . $stmt->error);
    }

    $stmt->close();
    respond(200, ['success' => true, 'message' => 'Atención eliminada']);
}


// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

/** Convierte un mysqli_result en array asociativo */
function fetchAll(mysqli_result $result): array
{
    $rows = [];
    while ($row = $result->fetch_assoc()) {
        $rows[] = $row;
    }
    return $rows;
}

/** Valida que los campos requeridos existan y no estén vacíos */
function validateRequired(array $data, array $fields): void
{
    foreach ($fields as $field) {
        if (!isset($data[$field]) || $data[$field] === '') {
            respond(422, ['error' => "Campo requerido faltante: $field"]);
            exit;
        }
    }
}

/** Envía respuesta JSON con código HTTP */
function respond(int $code, mixed $payload): void
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}
