package br.com.portolog.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

@Entity
@Table(name = "vehicles")
public class Vehicle {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank private String plate;
    @NotBlank private String name;
    @NotBlank private String type;
    @NotBlank private String status;
    @NotBlank private String driver;
    @PositiveOrZero private int mileage;
    @PositiveOrZero private int nextServiceMileage;
    private double latitude;
    private double longitude;

    protected Vehicle() {}

    public Vehicle(String plate, String name, String type, String status, String driver, int mileage, int nextServiceMileage, double latitude, double longitude) {
        this.plate = plate; this.name = name; this.type = type; this.status = status; this.driver = driver;
        this.mileage = mileage; this.nextServiceMileage = nextServiceMileage; this.latitude = latitude; this.longitude = longitude;
    }

    public Long getId() { return id; }
    public String getPlate() { return plate; }
    public String getName() { return name; }
    public String getType() { return type; }
    public String getStatus() { return status; }
    public String getDriver() { return driver; }
    public int getMileage() { return mileage; }
    public int getNextServiceMileage() { return nextServiceMileage; }
    public double getLatitude() { return latitude; }
    public double getLongitude() { return longitude; }
    public void update(String name, String type, String status, String driver, int mileage, int nextServiceMileage, double latitude, double longitude) {
        this.name = name; this.type = type; this.status = status; this.driver = driver;
        this.mileage = mileage; this.nextServiceMileage = nextServiceMileage; this.latitude = latitude; this.longitude = longitude;
    }
}