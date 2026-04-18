CREATE TABLE doctor_availability_slots (
    id BIGSERIAL PRIMARY KEY,
    doctor_id BIGINT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    available_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    CONSTRAINT chk_availability_time_range CHECK (start_time < end_time)
);

CREATE INDEX idx_doctor_availability_slots_doctor_date
    ON doctor_availability_slots (doctor_id, available_date);
