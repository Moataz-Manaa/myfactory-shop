# myfactory-shop

A small Spring Boot + Angular app. It only exists to test
a personal software factory: its pull requests may be written by an AI agent.

- `backend/`: Spring Boot. `GET /api/products` lists the products.
- `frontend/`: Angular. One page that shows them.

## Run it

Java 17 or newer, Maven and Node 24. In two terminals:

```
mvn -f backend/pom.xml spring-boot:run
npm --prefix frontend ci
npm --prefix frontend start
```

Then open http://127.0.0.1:4310.

## Test it

```
mvn -B -f backend/pom.xml verify
npm --prefix frontend test
npm --prefix frontend run build
```
