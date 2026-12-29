# inner

This library was generated with [Nx](https://nx.dev).

## Building

Run `nx build inner` to build the library.

## Running unit tests

Run `nx test inner` to execute the unit tests via [Jest](https://jestjs.io).


ts-node your-script.ts


i was forced to remove factory and createComponentUniversal, as it messing up with our new setup

or 

```
reate one file helloworld.ts

function hello(person){
   return "Hello, " + person;
}
let user = "Aamod Tiwari";
const result = hello(user);
console.log("Result", result)
Open command prompt and type the following command

tsc helloworld.ts
Again run the command

node helloworld.js
Result will display on console
```

## Support section titles

The support section passes `{ attributes: {}, content: title }` to `strongComponent` from `html-typography-tags`, rendering both section titles inside `<strong>` elements. The regression test is in `src/components/supportSection/supportComponent.spec.ts`.
