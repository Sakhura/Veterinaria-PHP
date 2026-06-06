-- =============================================================
--  VetSystem Pro — Esquema de Base de Datos
--  Motor  : MySQL 8.0+
--  Charset: utf8mb4
--  Autor  : [Nombre del Alumno]
-- =============================================================

-- Crear y seleccionar la base de datos
CREATE DATABASE IF NOT EXISTS veterinaria_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE veterinaria_db;

-- Eliminar tablas previas (orden inverso de FK para reinstalación)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS atenciones;
DROP TABLE IF EXISTS pacientes;
DROP TABLE IF EXISTS propietarios;
DROP TABLE IF EXISTS veterinarios;
DROP TABLE IF EXISTS especialidades;
DROP TABLE IF EXISTS actividades_clinicas;
DROP TABLE IF EXISTS destino_paciente;
SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------
-- Tabla: veterinarios
-- Médicos veterinarios del recinto
-- -------------------------------------------------------------
CREATE TABLE veterinarios (
    id         INT UNSIGNED     AUTO_INCREMENT PRIMARY KEY,
    nombre     VARCHAR(100)     NOT NULL,
    apellido   VARCHAR(100)     NOT NULL,
    email      VARCHAR(150)     UNIQUE,
    activo     TINYINT(1)       NOT NULL DEFAULT 1,
    created_at TIMESTAMP        DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Tabla: propietarios
-- Dueños de las mascotas
-- -------------------------------------------------------------
CREATE TABLE propietarios (
    id       INT UNSIGNED  AUTO_INCREMENT PRIMARY KEY,
    rut      VARCHAR(12)   UNIQUE,
    nombre   VARCHAR(100)  NOT NULL,
    apellido VARCHAR(100)  NOT NULL,
    telefono VARCHAR(20),
    email    VARCHAR(150)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Tabla: pacientes
-- Mascotas registradas (vinculadas a un propietario)
-- -------------------------------------------------------------
CREATE TABLE pacientes (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre_mascota  VARCHAR(100) NOT NULL,
    especie         ENUM('Perro','Gato','Ave','Reptil','Conejo','Otro') NOT NULL DEFAULT 'Otro',
    raza            VARCHAR(100),
    edad            TINYINT UNSIGNED COMMENT 'Edad en años',
    id_propietario  INT UNSIGNED NOT NULL,
    CONSTRAINT fk_pac_prop
        FOREIGN KEY (id_propietario) REFERENCES propietarios(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Tabla: especialidades
-- Áreas médicas disponibles
-- -------------------------------------------------------------
CREATE TABLE especialidades (
    id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Tabla: actividades_clinicas
-- Procedimientos que se realizan en cada atención
-- -------------------------------------------------------------
CREATE TABLE actividades_clinicas (
    id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Tabla: destino_paciente
-- Estado de egreso al finalizar la atención
-- -------------------------------------------------------------
CREATE TABLE destino_paciente (
    id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- Tabla: atenciones  ← ENTIDAD CONSOLIDADORA
-- Une paciente, veterinario, especialidad, actividad y destino
-- -------------------------------------------------------------
CREATE TABLE atenciones (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    id_paciente     INT UNSIGNED NOT NULL,
    id_veterinario  INT UNSIGNED NOT NULL,
    id_especialidad INT UNSIGNED NOT NULL,
    id_actividad    INT UNSIGNED NOT NULL,
    id_destino      INT UNSIGNED NOT NULL,
    fecha_ingreso   DATE         NOT NULL,
    fecha_alta      DATE         NULL COMMENT 'NULL si el paciente aún está en atención',
    diagnostico     TEXT         NOT NULL,
    created_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_at_pac  FOREIGN KEY (id_paciente)     REFERENCES pacientes(id)            ON DELETE RESTRICT,
    CONSTRAINT fk_at_vet  FOREIGN KEY (id_veterinario)  REFERENCES veterinarios(id)         ON DELETE RESTRICT,
    CONSTRAINT fk_at_esp  FOREIGN KEY (id_especialidad) REFERENCES especialidades(id)       ON DELETE RESTRICT,
    CONSTRAINT fk_at_act  FOREIGN KEY (id_actividad)    REFERENCES actividades_clinicas(id) ON DELETE RESTRICT,
    CONSTRAINT fk_at_dst  FOREIGN KEY (id_destino)      REFERENCES destino_paciente(id)     ON DELETE RESTRICT,

    INDEX idx_fecha_ingreso (fecha_ingreso),
    INDEX idx_paciente      (id_paciente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================================
-- DATOS DE PRUEBA
-- =============================================================

-- Veterinarios
INSERT INTO veterinarios (nombre, apellido, email) VALUES
    ('Carlos',   'Muñoz Herrera',   'c.munoz@vetsystempro.cl'),
    ('Ana',      'Pérez Lagos',     'a.perez@vetsystempro.cl'),
    ('Roberto',  'Silva Torres',    'r.silva@vetsystempro.cl'),
    ('María',    'González Rojas',  'm.gonzalez@vetsystempro.cl');

-- Propietarios
INSERT INTO propietarios (rut, nombre, apellido, telefono, email) VALUES
    ('12.345.678-9', 'Juan',    'Rodríguez Vega',  '+56912345678', 'jrodriguez@mail.cl'),
    ('15.678.901-2', 'Carmen',  'Soto Fuentes',    '+56923456789', 'csoto@mail.cl'),
    ('9.876.543-1',  'Pedro',   'González Castro', '+56934567890', 'pgonzalez@mail.cl'),
    ('18.234.567-8', 'Valeria', 'López Muñoz',     '+56945678901', 'vlopez@mail.cl'),
    ('14.111.222-3', 'Diego',   'Martínez Ríos',   '+56956789012', 'dmartinez@mail.cl');

-- Pacientes (mascotas)
INSERT INTO pacientes (nombre_mascota, especie, raza, edad, id_propietario) VALUES
    ('Rex',    'Perro',  'Golden Retriever', 3, 1),
    ('Luna',   'Gato',   'Persa',            2, 2),
    ('Tweety', 'Ave',    'Canario',          1, 3),
    ('Balu',   'Perro',  'Labrador',         5, 4),
    ('Nieve',  'Gato',   'Angora',           4, 5),
    ('Rocky',  'Perro',  'Bulldog Francés',  2, 1),
    ('Mia',    'Gato',   'Siamés',           3, 2),
    ('Loki',   'Reptil', 'Iguana Verde',     1, 3);

-- Especialidades
INSERT INTO especialidades (nombre) VALUES
    ('Cirugía'),
    ('Medicina General'),
    ('Dermatología'),
    ('Traumatología'),
    ('Oftalmología'),
    ('Cardiología');

-- Actividades clínicas
INSERT INTO actividades_clinicas (nombre) VALUES
    ('Consulta General'),
    ('Vacunación'),
    ('Cirugía Menor'),
    ('Toma de Exámenes'),
    ('Curación de Heridas'),
    ('Control Post-Operatorio'),
    ('Baño Medicado'),
    ('Lectura de Receta');

-- Destinos del paciente
INSERT INTO destino_paciente (nombre) VALUES
    ('Alta Médica'),
    ('Hospitalización'),
    ('Derivación a Especialista'),
    ('Observación 24h'),
    ('UCI Animal');

-- Atenciones de ejemplo
INSERT INTO atenciones
    (id_paciente, id_veterinario, id_especialidad, id_actividad, id_destino, fecha_ingreso, fecha_alta, diagnostico)
VALUES
    (1, 1, 1, 3, 1, '2024-11-28', '2024-11-28', 'Úlcera en pata delantera derecha. Limpieza y sutura. Evolución favorable.'),
    (2, 2, 2, 1, 1, '2024-11-27', '2024-11-27', 'Bronquitis aguda leve. Prescripción de antibióticos.'),
    (3, 3, 3, 7, 1, '2024-11-26', '2024-11-26', 'Dermatitis irritativa. Baño medicado con clorhexidina.'),
    (4, 4, 4, 3, 2, '2024-11-25',  NULL,         'Fractura metatarsiana izquierda. Cirugía programada. Hospitalización.'),
    (5, 1, 5, 4, 3, '2024-11-24',  NULL,         'Conjuntivitis bilateral. Derivada a oftalmología para seguimiento.'),
    (6, 2, 2, 2, 1, '2024-11-23', '2024-11-23', 'Vacunación antirrábica anual y polivalente. Sin complicaciones.'),
    (7, 3, 3, 5, 4, '2024-11-22',  NULL,         'Herida profunda por mordedura. Curación y observación.'),
    (1, 4, 2, 6, 1, '2024-11-20', '2024-11-21', 'Control post-operatorio de intervención previa. Cicatrización normal.'),
    (8, 1, 2, 1, 1, '2024-11-19', '2024-11-19', 'Consulta rutinaria. Animal en buen estado de salud general.');
