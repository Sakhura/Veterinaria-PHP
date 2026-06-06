<?php
/**
 * VetSystem Pro — Configuración de Base de Datos
 *
 * Editar estas constantes según el entorno de desarrollo.
 * Valores por defecto para XAMPP en Windows/Mac/Linux.
 */

define('DB_HOST',    'localhost');   // Servidor MySQL
define('DB_USER',    'root');        // Usuario (por defecto en XAMPP)
define('DB_PASS',    '');            // Contraseña (vacía por defecto en XAMPP)
define('DB_NAME',    'veterinaria_db');
define('DB_PORT',    3306);
define('DB_CHARSET', 'utf8mb4');

/**
 * Establece y retorna una conexión MySQLi.
 * Envía respuesta JSON de error y detiene ejecución si falla.
 */
function getConnection(): mysqli
{
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT);

    if ($conn->connect_error) {
        http_response_code(500);
        echo json_encode([
            'error'   => true,
            'message' => 'Error de conexión: ' . $conn->connect_error,
        ]);
        exit;
    }

    $conn->set_charset(DB_CHARSET);
    return $conn;
}
