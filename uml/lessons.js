'use strict';
const lessons = {
  use: {
    title: 'Use case', question: 'Who uses the app, and what can they do?',
    simple: 'Think of a library noticeboard. It lists things a student can do, such as finding or borrowing a book. A use case diagram gives you that same view of an app.',
    bangla: 'কে সিস্টেম ব্যবহার করে আর কী কাজ করতে পারে, এই ডায়াগ্রামে তা দেখানো হয়।',
    symbols: 'A stick figure is an actor. An oval is a goal. The system boundary encloses the goals. A solid line shows which actor participates in a goal.',
    formal: 'A use case diagram shows actors and the goals they achieve through interactions with a system.',
    quiz: ['Which symbol represents the goal “Borrow a book”?', 'An oval. The Student is the actor.'],
    types: ['Actor','Use case'], links: ['Association','Include','Extend'],
    story: 'A student uses the library app to find and borrow books.',
    prompts: ['Who is outside the system?', 'What goals are inside the box?', 'Which lines connect each actor to their goals?'],
    rows: [['Actor','Student'],['Use case','Find a book'],['Use case','Borrow a book']],
    edges: [[0,1,'Association',''],[0,2,'Association','']]
  },
  class: {
    title: 'Class', question: 'What is the app made of?',
    simple: 'Imagine a recipe card for making books in a game. Every book has a title and can be marked as borrowed. A class describes what all those Book objects have in common.',
    bangla: 'ক্লাস হলো নকশা। এতে কী তথ্য থাকবে আর কী কাজ করা যাবে তা লেখা থাকে।',
    symbols: 'A class box can have three compartments for its name, attributes and operations. An open triangle in generalization points to the more general class. A filled diamond goes at the whole end of a composition.',
    formal: 'A class diagram shows the static structure of a system, including classes, their attributes and operations, and their relationships.',
    quiz: ['Is title an attribute or an operation?', 'An attribute. It is information a Book stores.'],
    types: ['Class'], links: ['Association','Generalization','Composition','Dependency'],
    story: 'A Loan connects the student who borrowed a book to the book that was borrowed.',
    prompts: ['What is each class called?', 'Which lines inside the box list attributes and operations?', 'What does the line or arrow say about the relationship?'],
    rows: [['Class','Student','- name: String'],['Class','Loan','- dueDate: Date\n+ close(): void'],['Class','Book','- title: String\n+ isAvailable(): boolean']],
    edges: [[0,1,'Association','holds'],[1,2,'Association','records']]
  },
  sequence: {
    title: 'Sequence', question: 'Who sends each message, and in what order?',
    simple: 'Imagine reading a group chat from top to bottom. First the app asks the controller to borrow a book, then the controller asks the service to check the rules.',
    bangla: 'কে কাকে কখন বার্তা পাঠায়, ওপর থেকে নিচে পড়ে তার ক্রম বোঝা যায়।',
    symbols: 'Participants go across the top. Dashed lifelines run down the page. Message arrows show who sends something to whom. Time moves downward.',
    formal: 'A sequence diagram represents interactions among participants as time-ordered messages along lifelines.',
    quiz: ['Where do you look for the first message?', 'At the top of the lifelines.'],
    types: ['Participant'], links: ['Call','Return'],
    story: 'The browser sends a borrow request through a controller, service and repository.',
    prompts: ['Which participants appear across the top?', 'Who sends the top message and who receives it?', 'What happens on the next arrow down?'],
    rows: [['Participant','Browser'],['Participant','Controller'],['Participant','Service'],['Participant','Repository']],
    edges: [[0,1,'Call','borrow book'],[1,2,'Call','check rules'],[2,3,'Call','save loan'],[3,2,'Return','saved loan'],[2,1,'Return','loan details'],[1,0,'Return','confirmation']]
  },
  activity: {
    title: 'Activity', question: 'What steps does the app follow?',
    simple: 'Think of directions with a choice. If the book is available, save a loan. If someone already borrowed it, show a message instead.',
    bangla: 'কাজের ধাপ এবং সিদ্ধান্তের ওপর নির্ভর করে কোন পথে যেতে হবে তা দেখায়।',
    symbols: 'A filled dot starts the flow, rounded rectangles are actions, a diamond marks a decision and a ringed dot ends the flow. Put conditions in brackets on outgoing branches.',
    formal: 'An activity diagram models the flow of actions and decisions in a process.',
    quiz: ['Where do you write [unavailable]?', 'On the outgoing arrow for that branch.'],
    types: ['Start','Action','Decision','End'], links: ['Flow'],
    story: 'The library checks availability and follows one of two paths.',
    prompts: ['Where does the process start?', 'What question does the diamond ask?', 'Which path would you follow if the book is unavailable?'],
    rows: [['Start','Start'],['Action','Check book'],['Decision','Available?'],['Action','Save loan'],['Action','Show unavailable'],['End','End']],
    edges: [[0,1,'Flow',''],[1,2,'Flow',''],[2,3,'Flow','available'],[2,4,'Flow','unavailable'],[3,5,'Flow',''],[4,5,'Flow','']]
  },
  state: {
    title: 'State machine', question: 'How does one thing change over time?',
    simple: 'Follow just one book. Borrowing changes its state from Available to On loan. Returning it makes it Available again.',
    bangla: 'একটি জিনিসের অবস্থা কোন ঘটনায় কীভাবে বদলায়, সেটি দেখায়।',
    symbols: 'Rounded boxes represent states. Arrows are transitions. The label names the event that triggers a transition.',
    formal: 'A state machine diagram models an object’s states and the transitions triggered by events.',
    quiz: ['What event moves On loan back to Available?', 'Return. On loan is the current state.'],
    types: ['Start','State','End'], links: ['Transition'],
    story: 'Borrow and return change the state of one library book.',
    prompts: ['What single object are you following?', 'Which names describe its states?', 'What event triggers each arrow?'],
    rows: [['Start','Start'],['State','Available'],['State','On loan']],
    edges: [[0,1,'Transition',''],[1,2,'Transition','borrow'],[2,1,'Transition','return']]
  }
};
const springLessons = [
  ['Getting started', 'Spring Boot gives a Java app starter dependencies, automatic configuration and an embedded server. @SpringBootApplication marks the main configuration class and enables component scanning and auto-configuration.'],
  ['Beans and dependency injection', 'A bean is an object Spring manages. Give BorrowController a constructor that takes BorrowService. Spring can supply the service when it creates the controller.'],
  ['Configuration and profiles', 'Put settings such as the server port in application.properties or application.yml. Use profiles to select settings or beans for environments such as development and testing.'],
  ['Starters and REST APIs', 'A starter groups related dependencies. A controller handles an HTTP request and returns a response. For example, POST /loans can ask the library to create a loan and return 201 when it succeeds.'],
  ['Data access and databases', 'An entity represents persistent data, such as a Loan. A repository gives the service methods to access it. The notes cover JPA, JDBC, MongoDB, transactions, H2, MySQL/PostgreSQL, pooling and database initialization.'],
  ['Validation and error handling', 'Check that a borrow request includes a book ID. Bean validation checks incoming data. Exception handlers can turn failures into clear HTTP responses.'],
  ['Security', 'Authentication checks who someone is. Authorization checks whether that person may borrow books or manage the catalogue. The notes also cover password encoding, JWT and roles.'],
  ['Testing', 'Test the borrowing rule by itself, then test how the web layer receives requests and how the data layer stores loans. JUnit, Mockito, @WebMvcTest and @DataJpaTest each help with different parts.'],
  ['Logging, Actuator and DevTools', 'Logs tell you what the app did. Actuator exposes operational information such as health and metrics. DevTools supports a faster edit-and-restart cycle during development.'],
  ['Caching, scheduled jobs and async work', 'The catalogue can reuse cached search results. A scheduled task can check overdue loans every morning. Async work can handle a separate task while the main request continues.'],
  ['Messaging and files', 'RabbitMQ, Kafka and JMS help systems pass messages. A library can send a loan event to a reminder system. Multipart uploads can bring in a cover image for a book.'],
  ['Serving pages and deploying', 'The notes cover static files, Thymeleaf templates, CORS, executable JARs, Docker, cloud deployment and CI/CD. An executable JAR packages an app so it can start with java -jar.'],
  ['Microservices and extension points', 'A larger library could have independent catalogue and loan services. The notes introduce Spring Cloud, service discovery, gateways, circuit breakers, configuration servers, application events and custom starters.']
];
