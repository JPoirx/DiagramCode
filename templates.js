// Diagram Templates Library
// Collection of common diagram templates for quick start

const DIAGRAM_TEMPLATES = {
  mermaid: {
    flowchart: {
      name: 'Flowchart',
      description: 'Basic flowchart with decision points',
      code: `graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Process 1]
    B -->|No| D[Process 2]
    C --> E[End]
    D --> E`
    },
    sequence: {
      name: 'Sequence Diagram',
      description: 'User authentication sequence',
      code: `sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Database

    User->>Frontend: Enter credentials
    Frontend->>Backend: POST /login
    Backend->>Database: Verify user
    Database-->>Backend: User data
    Backend-->>Frontend: JWT token
    Frontend-->>User: Login successful`
    },
    classDiagram: {
      name: 'Class Diagram',
      description: 'Object-oriented class structure',
      code: `classDiagram
    class Animal {
        +String name
        +int age
        +makeSound()
    }
    class Dog {
        +String breed
        +bark()
    }
    class Cat {
        +String color
        +meow()
    }
    Animal <|-- Dog
    Animal <|-- Cat`
    },
    stateDiagram: {
      name: 'State Diagram',
      description: 'Order processing states',
      code: `stateDiagram-v2
    [*] --> Pending
    Pending --> Processing: Payment confirmed
    Processing --> Shipped: Order packed
    Shipped --> Delivered: Delivery complete
    Delivered --> [*]

    Processing --> Cancelled: Cancel request
    Cancelled --> [*]`
    },
    erDiagram: {
      name: 'ER Diagram',
      description: 'Entity-relationship database design',
      code: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    CUSTOMER {
        string name
        string email
        string address
    }
    ORDER {
        int orderID
        date orderDate
        string status
    }
    LINE-ITEM {
        string productCode
        int quantity
        float price
    }`
    },
    gantt: {
      name: 'Gantt Chart',
      description: 'Project timeline',
      code: `gantt
    title Project Timeline
    dateFormat  YYYY-MM-DD
    section Planning
    Requirements    :a1, 2024-01-01, 7d
    Design         :a2, after a1, 5d
    section Development
    Backend        :a3, after a2, 10d
    Frontend       :a4, after a2, 10d
    section Testing
    QA Testing     :a5, after a3, 5d
    UAT            :a6, after a5, 3d`
    },
    gitGraph: {
      name: 'Git Graph',
      description: 'Git branching workflow',
      code: `gitGraph
    commit
    commit
    branch develop
    checkout develop
    commit
    commit
    checkout main
    merge develop
    commit
    branch feature
    checkout feature
    commit
    checkout develop
    merge feature
    checkout main
    merge develop`
    },
    pie: {
      name: 'Pie Chart',
      description: 'Data distribution',
      code: `pie title Market Share
    "Product A" : 45
    "Product B" : 30
    "Product C" : 15
    "Product D" : 10`
    }
  },
  plantuml: {
    sequence: {
      name: 'Sequence Diagram',
      description: 'API interaction sequence',
      code: `@startuml
actor User
participant "Web App" as App
participant "API Server" as API
database "Database" as DB

User -> App: Request data
activate App
App -> API: GET /api/data
activate API
API -> DB: Query
activate DB
DB --> API: Results
deactivate DB
API --> App: JSON Response
deactivate API
App --> User: Display data
deactivate App
@enduml`
    },
    usecase: {
      name: 'Use Case Diagram',
      description: 'System use cases',
      code: `@startuml
left to right direction
actor Customer
actor Admin

rectangle "E-Commerce System" {
  Customer -- (Browse Products)
  Customer -- (Add to Cart)
  Customer -- (Checkout)
  Admin -- (Manage Inventory)
  Admin -- (View Reports)
  (Checkout) .> (Process Payment) : include
  (Checkout) .> (Send Confirmation) : include
}
@enduml`
    },
    class: {
      name: 'Class Diagram',
      description: 'Class relationships',
      code: `@startuml
abstract class Animal {
  #String name
  #int age
  +{abstract} makeSound()
}

class Dog extends Animal {
  -String breed
  +bark()
}

class Cat extends Animal {
  -String color
  +meow()
}

class Owner {
  -String name
  -List<Animal> pets
  +adoptPet(Animal a)
}

Owner "1" -- "*" Animal : owns >
@enduml`
    },
    activity: {
      name: 'Activity Diagram',
      description: 'Process workflow',
      code: `@startuml
start
:User submits form;
if (Valid input?) then (yes)
  :Process data;
  :Save to database;
  if (Save successful?) then (yes)
    :Send confirmation;
    :Display success message;
  else (no)
    :Log error;
    :Display error message;
  endif
else (no)
  :Show validation errors;
endif
stop
@enduml`
    },
    component: {
      name: 'Component Diagram',
      description: 'System components',
      code: `@startuml
package "Frontend" {
  [React App] as ReactApp
  [Redux Store] as Store
}

package "Backend" {
  [API Gateway] as API
  [Auth Service] as Auth
  [Data Service] as Data
}

database "PostgreSQL" as DB

ReactApp --> API : HTTPS
API --> Auth
API --> Data
Data --> DB
Store <--> ReactApp
@enduml`
    },
    deployment: {
      name: 'Deployment Diagram',
      description: 'Infrastructure layout',
      code: `@startuml
node "Web Server" {
  [Nginx] as nginx
  [Node.js] as node
}

node "Application Server" {
  [API Service] as api
  [Background Jobs] as jobs
}

database "Database Server" {
  [PostgreSQL] as db
  [Redis Cache] as cache
}

nginx --> node : reverse proxy
node --> api : REST API
api --> db : SQL
api --> cache : cache
jobs --> db : batch process
@enduml`
    }
  }
};

// Template categories for UI organization
const TEMPLATE_CATEGORIES = {
  flowcharts: ['flowchart', 'gitGraph'],
  interactions: ['sequence'],
  structure: ['classDiagram', 'class', 'erDiagram', 'component'],
  processes: ['stateDiagram', 'activity', 'usecase'],
  planning: ['gantt', 'deployment'],
  data: ['pie']
};
