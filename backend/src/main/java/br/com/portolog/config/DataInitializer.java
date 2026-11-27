package br.com.portolog.config;

import br.com.portolog.domain.LoadingWindow;
import br.com.portolog.domain.Maintenance;
import br.com.portolog.domain.Vehicle;
import br.com.portolog.repository.LoadingWindowRepository;
import br.com.portolog.repository.MaintenanceRepository;
import br.com.portolog.repository.VehicleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seedDemoData(VehicleRepository vehicles, LoadingWindowRepository windows, MaintenanceRepository maintenances) {
        return args -> {
            if (vehicles.count() > 0) return;
            vehicles.save(new Vehicle("QXZ-4A21", "Volvo FH 540", "Cavalo mecânico", "Em rota", "Marcos Oliveira", 84200, 85000, -23.9608, -46.3331));
            vehicles.save(new Vehicle("RTA-9B72", "Scania R 450", "Cavalo mecânico", "No pátio", "Ana Costa", 51640, 60000, -23.9535, -46.3201));
            vehicles.save(new Vehicle("FJK-2C18", "Mercedes Actros", "Caminhão basculante", "Aguardando", "João Santos", 124800, 125000, -23.9750, -46.3500));
            vehicles.save(new Vehicle("PML-7D55", "Caminhão fora de estrada", "Minerador", "Manutenção", "Carlos Lima", 212400, 215000, -23.9650, -46.3400));
            windows.save(new LoadingWindow("QXZ-4A21", "Descarga de minério", "Píer 2 · Terminal leste", "Em operação", LocalDateTime.now().minusMinutes(18), 45));
            windows.save(new LoadingWindow("RTA-9B72", "Carregamento de contêiner", "Pátio C · Portão 4", "Agendada", LocalDateTime.now().plusMinutes(25), 60));
            windows.save(new LoadingWindow("FJK-2C18", "Expedição de carga", "Balança norte", "Atrasada", LocalDateTime.now().minusMinutes(12), 35));
            maintenances.save(new Maintenance("FJK-2C18", "Revisão preventiva", "Programada", LocalDate.now().plusDays(3), 125000));
            maintenances.save(new Maintenance("QXZ-4A21", "Troca de óleo", "Atenção", LocalDate.now().plusDays(8), 85000));
            maintenances.save(new Maintenance("PML-7D55", "Inspeção de freios", "Em andamento", LocalDate.now().plusDays(1), 215000));
        };
    }
}