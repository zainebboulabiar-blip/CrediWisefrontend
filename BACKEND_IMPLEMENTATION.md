# Backend Implementation Checklist

## 📋 Vue d'ensemble

Cette checklist décrit tous les endpoints Quarkus à implémenter pour que le système client fonctionne complètement.

## 🏗️ Entités JPA à Créer

### 1. Entité Clients (Principal)

```java
// Location: src/main/java/com/creditwise/clients/entity/Clients.java

@Entity
@Table(name = "clients")
public class Clients {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;

    public String segment;
    public String scoring;
    public String cin;
    public String firstName;
    public String lastName;
    public String companyName;
    public String registrationNumber;
    public String nationalId;
    
    @Column(name = "date_of_birth")
    public LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    @Column(name = "nationality_id")
    public UUID nationalityId;  // ou FK vers Nationality
    public String taxIdentifier;
    public String sexe;  // MALE / FEMALE / OTHER
    
    public String email;
    public String primaryPhone;
    public String secondaryPhone;
    
    public String addressStreet;
    public String addressCity;
    public String addressPostal;
    public String addressCountry;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "agency_id")
    public Agency agency;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sector_activity_id")
    public SectorActivity sectorActivity;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sub_activity_id")
    public SubActivity subActivity;

    @Enumerated(EnumType.STRING)
    @Column(name = "cycle")
    public Cycle cycle;  // CYCLE_1 / CYCLE_2 / CYCLE_3 / CYCLE_4

    @Column(name = "assigned_manager_id")
    public UUID assignedManager;

    @Column(name = "principal_interlocutor_id")
    public UUID principalInterlocutor;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "family_situation_id")
    public FamilySituation familySituation;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    public LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    public LocalDateTime updatedAt;

    public int version;

    @PrePersist
    void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
```

### 2. Entité Nationality

```java
@Entity
@Table(name = "nationalities")
public class Nationality {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;

    @Column(unique = true, nullable = false)
    public String code;  // ISO-3166 (MAR, FRA, etc)
    
    @Column(nullable = false)
    public String name;  // Maroc, France, etc
    
    public String label;
}
```

### 3. Entité SectorActivity

```java
@Entity
@Table(name = "sector_activities")
public class SectorActivity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;

    @Column(nullable = false)
    public String name;
    
    public String description;
    public String label;
}
```

### 4. Entité SubActivity

```java
@Entity
@Table(name = "sub_activities")
public class SubActivity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;

    @Column(nullable = false)
    public String name;
    
    @ManyToOne
    @JoinColumn(name = "sector_activity_id", nullable = false)
    public SectorActivity sectorActivity;
    
    public String description;
    public String label;
}
```

### 5. Entité FamilySituation

```java
@Entity
@Table(name = "family_situations")
public class FamilySituation {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;

    @Column(unique = true, nullable = false)
    public String code;  // SINGLE, MARRIED, DIVORCED, WIDOWED
    
    @Column(nullable = false)
    public String name;
    
    public String label;
}
```

### 6. Enum Cycle

```java
public enum Cycle {
    CYCLE_1,
    CYCLE_2,
    CYCLE_3,
    CYCLE_4;
}
```

### 7. Enum Sexe

```java
public enum Sexe {
    MALE,
    FEMALE,
    OTHER;
}
```

## 📦 Repositories à Créer

### 1. ClientsRepository

```java
// Location: src/main/java/com/creditwise/clients/repository/ClientsRepository.java

@Repository
public interface ClientsRepository extends PanacheRepository<Clients> {
    
    // Recherche par email
    Clients findByEmail(String email);
    
    // Recherche par CIN
    Clients findByCin(String cin);
    
    // Recherche par agence
    List<Clients> findByAgencyId(UUID agencyId);
    
    // Recherche par gestionnaire assigné
    List<Clients> findByAssignedManager(UUID managerId);
}
```

### 2. NationalityRepository

```java
@Repository
public interface NationalityRepository extends PanacheRepository<Nationality> {
    Nationality findByCode(String code);
}
```

### 3. SectorActivityRepository

```java
@Repository
public interface SectorActivityRepository extends PanacheRepository<SectorActivity> {
}
```

### 4. SubActivityRepository

```java
@Repository
public interface SubActivityRepository extends PanacheRepository<SubActivity> {
}
```

### 5. FamilySituationRepository

```java
@Repository
public interface FamilySituationRepository extends PanacheRepository<FamilySituation> {
    FamilySituation findByCode(String code);
}
```

## 🌐 Resources REST à Créer

### 1. ClientResource

```java
// Location: src/main/java/com/creditwise/clients/resource/ClientResource.java

@Path("/clientResource")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ClientResource {

    @Inject
    ClientsRepository clientsRepository;

    // GET all clients
    @GET
    public Response getAllClients() {
        return Response.ok(clientsRepository.listAll()).build();
    }

    // GET client by ID
    @GET
    @Path("/{id}")
    public Response getClientById(@PathParam("id") UUID id) {
        Clients client = clientsRepository.findById(id);
        if (client == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        return Response.ok(client).build();
    }

    // POST create new client
    @POST
    public Response createClient(Clients client) {
        try {
            client.id = UUID.randomUUID();
            client.createdAt = LocalDateTime.now();
            client.updatedAt = LocalDateTime.now();
            clientsRepository.persistAndFlush(client);
            return Response.status(Response.Status.CREATED).entity(client).build();
        } catch (Exception e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("message", e.getMessage()))
                    .build();
        }
    }

    // PUT update client
    @PUT
    @Path("/{id}")
    public Response updateClient(@PathParam("id") UUID id, Clients clientData) {
        try {
            Clients client = clientsRepository.findById(id);
            if (client == null) {
                return Response.status(Response.Status.NOT_FOUND).build();
            }
            
            // Update fields
            client.segment = clientData.segment;
            client.scoring = clientData.scoring;
            client.firstName = clientData.firstName;
            client.lastName = clientData.lastName;
            // ... copy other fields
            client.updatedAt = LocalDateTime.now();
            
            clientsRepository.persistAndFlush(client);
            return Response.ok(client).build();
        } catch (Exception e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("message", e.getMessage()))
                    .build();
        }
    }

    // DELETE client
    @DELETE
    @Path("/{id}")
    public Response deleteClient(@PathParam("id") UUID id) {
        Clients client = clientsRepository.findById(id);
        if (client == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        clientsRepository.delete(client);
        return Response.noContent().build();
    }
}
```

### 2. NationalityResource

```java
@Path("/nationalityResource")
@Produces(MediaType.APPLICATION_JSON)
public class NationalityResource {

    @Inject
    NationalityRepository nationalityRepository;

    @GET
    public Response getAllNationalities() {
        return Response.ok(nationalityRepository.listAll()).build();
    }

    @GET
    @Path("/{id}")
    public Response getNationalityById(@PathParam("id") UUID id) {
        Nationality nationality = nationalityRepository.findById(id);
        if (nationality == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        return Response.ok(nationality).build();
    }
}
```

### 3. SectorActivityResource

```java
@Path("/sectorActivityResource")
@Produces(MediaType.APPLICATION_JSON)
public class SectorActivityResource {

    @Inject
    SectorActivityRepository sectorActivityRepository;

    @GET
    public Response getAllSectorActivities() {
        return Response.ok(sectorActivityRepository.listAll()).build();
    }

    @GET
    @Path("/{id}")
    public Response getSectorActivityById(@PathParam("id") UUID id) {
        SectorActivity activity = sectorActivityRepository.findById(id);
        if (activity == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        return Response.ok(activity).build();
    }
}
```

### 4. SubActivityResource

```java
@Path("/subActivityResource")
@Produces(MediaType.APPLICATION_JSON)
public class SubActivityResource {

    @Inject
    SubActivityRepository subActivityRepository;

    @GET
    public Response getAllSubActivities() {
        return Response.ok(subActivityRepository.listAll()).build();
    }

    @GET
    @Path("/{id}")
    public Response getSubActivityById(@PathParam("id") UUID id) {
        SubActivity activity = subActivityRepository.findById(id);
        if (activity == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        return Response.ok(activity).build();
    }
}
```

### 5. FamilySituationResource

```java
@Path("/familySituationResource")
@Produces(MediaType.APPLICATION_JSON)
public class FamilySituationResource {

    @Inject
    FamilySituationRepository familySituationRepository;

    @GET
    public Response getAllFamilySituations() {
        return Response.ok(familySituationRepository.listAll()).build();
    }

    @GET
    @Path("/{id}")
    public Response getFamilySituationById(@PathParam("id") UUID id) {
        FamilySituation situation = familySituationRepository.findById(id);
        if (situation == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }
        return Response.ok(situation).build();
    }
}
```

## 🗄️ Migration Database (Flyway/Liquibase)

### Schema SQL

```sql
-- Nationalities
CREATE TABLE nationalities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    label VARCHAR(100)
);

-- Sector Activities
CREATE TABLE sector_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    label VARCHAR(200)
);

-- Sub Activities
CREATE TABLE sub_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    sector_activity_id UUID NOT NULL REFERENCES sector_activities(id),
    description TEXT,
    label VARCHAR(200)
);

-- Family Situations
CREATE TABLE family_situations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    label VARCHAR(100)
);

-- Clients
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    segment VARCHAR(50),
    scoring VARCHAR(50),
    cin VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    company_name VARCHAR(255),
    registration_number VARCHAR(50),
    national_id VARCHAR(20),
    date_of_birth DATE,
    nationality_id UUID REFERENCES nationalities(id),
    tax_identifier VARCHAR(50),
    sexe VARCHAR(20),
    email VARCHAR(255) UNIQUE NOT NULL,
    primary_phone VARCHAR(20) NOT NULL,
    secondary_phone VARCHAR(20),
    address_street VARCHAR(255),
    address_city VARCHAR(100),
    address_postal VARCHAR(20),
    address_country VARCHAR(100),
    agency_id UUID NOT NULL REFERENCES agencies(id),
    sector_activity_id UUID NOT NULL REFERENCES sector_activities(id),
    sub_activity_id UUID NOT NULL REFERENCES sub_activities(id),
    cycle VARCHAR(20),
    assigned_manager_id UUID,
    principal_interlocutor_id UUID,
    family_situation_id UUID REFERENCES family_situations(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    version INT DEFAULT 0
);

-- Create indexes
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_clients_cin ON clients(cin);
CREATE INDEX idx_clients_agency ON clients(agency_id);
CREATE INDEX idx_clients_manager ON clients(assigned_manager_id);
```

## ✅ Implementation Checklist

### Entités JPA
- [ ] Créer Clients entity
- [ ] Créer Nationality entity
- [ ] Créer SectorActivity entity
- [ ] Créer SubActivity entity
- [ ] Créer FamilySituation entity
- [ ] Créer enum Cycle
- [ ] Créer enum Sexe

### Repositories
- [ ] Créer ClientsRepository
- [ ] Créer NationalityRepository
- [ ] Créer SectorActivityRepository
- [ ] Créer SubActivityRepository
- [ ] Créer FamilySituationRepository

### Resources REST
- [ ] Créer ClientResource avec tous les endpoints
- [ ] Créer NationalityResource
- [ ] Créer SectorActivityResource
- [ ] Créer SubActivityResource
- [ ] Créer FamilySituationResource

### Database
- [ ] Créer les tables SQL
- [ ] Créer les indexes
- [ ] Charger les données de référence (Nationalities, FamilySituations, etc)

### Testing
- [ ] Tester GET /api/clientResource
- [ ] Tester POST /api/clientResource
- [ ] Tester PUT /api/clientResource/{id}
- [ ] Tester DELETE /api/clientResource/{id}
- [ ] Tester les entités support

### Integration
- [ ] Tester avec le frontend
- [ ] Vérifier les relations Many-to-One
- [ ] Vérifier la validation des données
- [ ] Tester la recherche et pagination

## 🔗 Dépendances Quarkus Requises

```xml
<!-- Dans pom.xml -->
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-hibernate-orm</artifactId>
</dependency>
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-hibernate-orm-panache</artifactId>
</dependency>
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-resteasy</artifactId>
</dependency>
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-resteasy-jsonb</artifactId>
</dependency>
<dependency>
    <groupId>io.quarkus</groupId>
    <artifactId>quarkus-jdbc-postgresql</artifactId>
</dependency>
```

## 📝 Données de Référence à Charger

### Nationalities
```sql
INSERT INTO nationalities (code, name, label) VALUES 
('MAR', 'Maroc', 'Maroc'),
('FRA', 'France', 'France'),
('ALG', 'Algérie', 'Algérie'),
('TUN', 'Tunisie', 'Tunisie');
```

### Family Situations
```sql
INSERT INTO family_situations (code, name, label) VALUES 
('SINGLE', 'Célibataire', 'Célibataire'),
('MARRIED', 'Marié(e)', 'Marié(e)'),
('DIVORCED', 'Divorcé(e)', 'Divorcé(e)'),
('WIDOWED', 'Veuf/Veuve', 'Veuf/Veuve');
```

## 🎯 Étapes Recommandées

1. **D'abord**: Créer les entités JPA et les repositories
2. **Ensuite**: Implémenter les Resources REST
3. **Puis**: Créer les migrations database
4. **Enfin**: Charger les données de référence et tester

## 📞 Support

Consulter:
- INTEGRATION_GUIDE.md pour plus de détails
- CLIENT_GUIDE.md pour les interactions frontend
- Les logs Quarkus pour débogage

Bon développement! 🚀
