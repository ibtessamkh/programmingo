// Course content. Question types:
//  mc    -> pick one; o[0] is always the correct option (shuffled at runtime)
//  type  -> type the exact output / missing word; a = answer
//  order -> arrange lines; lines are stored in the correct order
const mc = (q, o, why, code) => ({ t: 'mc', q, o, why, code });
const ty = (q, a, why, code) => ({ t: 'type', q, a, why, code });
const od = (q, lines, why) => ({ t: 'order', q, lines, why });
const level = (title, text, code, questions) => ({ title, text, code, questions });

export const TRACKS = [
  { id: 'python', name: 'Python', tag: 'Friendly first language', hue: 'a', levels: [
    level('Say hello', ['A program is a list of instructions that run from top to bottom.', 'print() shows something on the screen. Text goes inside quotes.'], 'print("Hello, world!")\nprint(2 + 3)', [
      mc('Which line prints the word Hi?', ['print("Hi")', 'show("Hi")', 'print Hi', 'echo "Hi"'], 'Python uses print() with quotes around text.'),
      ty('What does this print?', '7', 'Python calculates 3 + 4 first.', 'print(3 + 4)'),
      ty('What does this print?', '34', 'Quoted values are text, so + joins them.', 'print("3" + "4")'),
      mc('What surrounds text in Python?', ['Quotes', 'Angle brackets', 'Hash signs', 'Nothing'], 'Text (a string) is written inside quotes.'),
      od('Order the lines to print One, Two, Three.', ['print("One")', 'print("Two")', 'print("Three")'], 'Code runs from top to bottom.')]),
    level('Variables', ['A variable is a named box that keeps a value.', 'Use = to put a value in it. You can change it later.'], 'name = "Sam"\nage = 20\nage = age + 1\nprint(name, age)', [
      mc('Which creates a variable x equal to 5?', ['x = 5', '5 = x', 'x == 5', 'var x = 5'], 'Name on the left, value on the right.'),
      ty('What does this print?', '12', 'x becomes 10 + 2.', 'x = 10\nx = x + 2\nprint(x)'),
      mc('Which is a valid variable name?', ['my_score', '2score', 'my score', 'my-score'], 'No spaces, no dashes, cannot start with a digit.'),
      ty('What does this print?', '20', '* means multiply.', 'a = 4\nb = 5\nprint(a * b)'),
      od('Order the lines to print 8.', ['n = 3', 'n = n + 5', 'print(n)'], 'Create, update, then print.')]),
    level('Decisions', ['if runs a block only when a condition is true. else covers the other case.', 'The block is indented with 4 spaces.'], 'temp = -5\nif temp < 0:\n    print("Freezing")\nelse:\n    print("Mild")', [
      mc('Which operator checks equality?', ['==', '=', '!=', '=>'], '= assigns, == compares.'),
      ty('What does this print?', 'small', '3 is not greater than 10.', 'x = 3\nif x > 10:\n    print("big")\nelse:\n    print("small")'),
      mc('What must end an if line?', [':', ';', '{', 'then'], 'A colon opens the block.'),
      ty('What does this print?', 'True', '7 is different from 8.', 'print(7 != 8)'),
      od('Order the lines of this decision.', ['age = 20', 'if age >= 18:', '    print("adult")', 'else:', '    print("child")'], 'if first, its block, then else.')]),
    level('Loops', ['A loop repeats code.', 'range(3) gives 0, 1, 2. It stops before the number.'], 'for i in range(3):\n    print(i)', [
      ty('What is the last number printed?', '4', 'range(5) goes from 0 to 4.', 'for i in range(5):\n    print(i)'),
      ty('What does this print?', '6', '0+1+2+3 = 6.', 'total = 0\nfor i in range(4):\n    total = total + i\nprint(total)'),
      mc('Which loop repeats while a condition stays true?', ['while', 'for', 'if', 'def'], 'while checks the condition before each turn.'),
      ty('How many times is "go" printed?', '3', 'The values are 2, 3, 4.', 'for i in range(2, 5):\n    print("go")'),
      od('Order the countdown.', ['n = 3', 'while n > 0:', '    print(n)', '    n = n - 1'], 'Print, then decrease.')]),
    level('Functions and lists', ['def creates a function you can call many times.', 'A list holds many values. Positions start at 0.'], 'def double(n):\n    return n * 2\n\nnums = [4, 8, 15]\nprint(double(nums[0]))', [
      mc('Which keyword defines a function?', ['def', 'function', 'func', 'fn'], 'Python uses def.'),
      ty('What does this print?', '20', 'Position 1 is the second item.', 'a = [10, 20, 30]\nprint(a[1])'),
      ty('What does this print?', '10', 'add returns 4 + 6.', 'def add(a, b):\n    return a + b\n\nprint(add(4, 6))'),
      ty('What does this print?', '4', 'append adds one item.', 'a = [1, 2, 3]\na.append(4)\nprint(len(a))'),
      od('Order the function and its call.', ['def hi(name):', '    return "Hi " + name', 'print(hi("Ana"))'], 'Define before calling.')])]},
  { id: 'javascript', name: 'JavaScript', tag: 'The language of the web', hue: 'b', levels: [
    level('First output', ['JavaScript makes web pages interactive.', 'console.log() prints a value in the console.'], 'console.log("Hello!");\nconsole.log(5 * 2);', [
      mc('Which prints to the console?', ['console.log("Hi")', 'print("Hi")', 'echo("Hi")', 'log.console("Hi")'], 'console.log is the standard way.'),
      ty('What does this print?', '9', '* is multiplication.', 'console.log(3 * 3);'),
      ty('What does this print?', '22', '+ joins two strings.', 'console.log("2" + "2");'),
      mc('How do you write a one-line comment?', ['// note', '# note', '<!-- note -->', '** note'], 'JavaScript uses //.'),
      od('Order to print A, B, C.', ['console.log("A");', 'console.log("B");', 'console.log("C");'], 'Top to bottom.')]),
    level('let and const', ['let creates a variable you can change.', 'const creates one you cannot reassign.'], 'let score = 1;\nscore = score + 1;\nconst name = "Lee";', [
      mc('Which value cannot be reassigned?', ['const x = 1', 'let x = 1', 'var x = 1', 'x = 1'], 'const is constant.'),
      ty('What does this print?', '15', 'x becomes 10 + 5.', 'let x = 10;\nx += 5;\nconsole.log(x);'),
      ty('What does this print?', 'string', 'Quoted values are strings.', 'console.log(typeof "5");'),
      ty('What does this print?', '51', 'A string plus a number gives a string.', 'console.log("5" + 1);'),
      od('Order to print 6.', ['let n = 5;', 'n++;', 'console.log(n);'], 'Create, increase, print.')]),
    level('Conditions', ['if / else chooses a path.', '=== compares both value and type.'], 'const n = 7;\nif (n % 2 === 0) {\n  console.log("even");\n} else {\n  console.log("odd");\n}', [
      mc('Which is the strict equality operator?', ['===', '=', '=>', '!='], '=== also checks the type.'),
      ty('What does this print?', 'false', 'A number and a string are different types.', 'console.log(1 === "1");'),
      ty('What does this print?', 'yes', '8 is greater than 5.', 'if (8 > 5) console.log("yes");\nelse console.log("no");'),
      ty('What does this print?', '1', '% gives the remainder.', 'console.log(7 % 2);'),
      od('Order this if / else.', ['const a = 2;', 'if (a > 0) {', '  console.log("positive");', '} else {', '  console.log("other");', '}'], 'Braces wrap each block.')]),
    level('Loops', ['A for loop has a start, a condition and a step.'], 'for (let i = 0; i < 3; i++) {\n  console.log(i);\n}', [
      ty('What is the last number printed?', '2', 'The loop stops when i is 3.', 'for (let i = 0; i < 3; i++) console.log(i);'),
      ty('What does this print?', '10', '1+2+3+4 = 10.', 'let s = 0;\nfor (let i = 1; i <= 4; i++) s += i;\nconsole.log(s);'),
      mc('What does i++ do?', ['Adds 1 to i', 'Doubles i', 'Resets i', 'Compares i'], '++ increments.'),
      mc('Which keyword leaves a loop early?', ['break', 'stop', 'exit', 'end'], 'break ends the loop.'),
      od('Order this while loop.', ['let k = 0;', 'while (k < 2) {', '  console.log(k);', '  k++;', '}'], 'Without k++ it never ends.')]),
    level('Functions and arrays', ['Functions package reusable code.', 'Arrays keep lists; indexes start at 0.'], 'const sq = n => n * n;\nconst a = [2, 3];\nconsole.log(a.map(sq));', [
      ty('What does this print?', '16', '4 × 4 = 16.', 'const sq = n => n * n;\nconsole.log(sq(4));'),
      ty('What does this print?', '3', 'length counts items.', 'console.log([7, 8, 9].length);'),
      ty('What does this print?', 'b', 'Index 1 is the second item.', 'const a = ["a", "b"];\nconsole.log(a[1]);'),
      mc('Which adds an item to the end of an array?', ['push', 'pop', 'shift', 'slice'], 'push appends.'),
      od('Order the function and call.', ['function add(a, b) {', '  return a + b;', '}', 'console.log(add(1, 2));'], 'Define, then call.')])]},
  { id: 'web', name: 'HTML & CSS', tag: 'Build beautiful pages', hue: 'c', levels: [
    level('HTML tags', ['HTML describes the structure of a page with tags.', 'Most tags open and close: <p>text</p>.'], '<h1>My page</h1>\n<p>Welcome!</p>', [
      mc('Which tag is the biggest heading?', ['<h1>', '<h6>', '<head>', '<big>'], 'h1 is the top-level heading.'),
      mc('Which tag makes a paragraph?', ['<p>', '<par>', '<text>', '<pg>'], 'p means paragraph.'),
      ty('Type the closing tag for <p>', '</p>', 'Closing tags start with </.'),
      mc('Where does visible content go?', ['<body>', '<head>', '<title>', '<meta>'], 'body holds what you see.'),
      od('Order a tiny page.', ['<html>', '<body>', '<h1>Hi</h1>', '</body>', '</html>'], 'Tags close in reverse order.')]),
    level('Links and images', ['Attributes give extra information to a tag.'], '<a href="https://example.com">Visit</a>\n<img src="logo.png" alt="Our logo">', [
      mc('Which creates a link?', ['<a>', '<link>', '<url>', '<go>'], 'a is the anchor tag.'),
      ty('Which attribute holds a link address?', 'href', 'href = hypertext reference.'),
      mc('Which attribute describes an image for screen readers?', ['alt', 'title', 'name', 'src'], 'alt text keeps pages accessible.'),
      ty('Which attribute gives an image its file path?', 'src', 'src = source.'),
      mc('Which tag makes a bulleted list?', ['<ul>', '<ol>', '<li>', '<list>'], 'ul is unordered; li is each item.')]),
    level('CSS basics', ['CSS styles the page: a selector, then property: value pairs.'], 'h1 {\n  color: red;\n  font-size: 32px;\n}', [
      mc('Which property changes text color?', ['color', 'text-color', 'font-color', 'ink'], 'Just color.'),
      mc('Which selector targets class "card"?', ['.card', '#card', 'card', '*card'], 'A dot selects a class.'),
      mc('Which selector targets the id "top"?', ['#top', '.top', 'top', '@top'], 'A hash selects an id.'),
      ty('Which property sets the text size?', 'font-size', 'font-size takes values like 16px.'),
      od('Order this CSS rule.', ['p {', '  color: navy;', '}'], 'Selector, declarations, closing brace.')]),
    level('The box model', ['Every element is a box: content, padding, border, margin.'], '.box {\n  padding: 16px;\n  border: 2px solid red;\n  margin: 8px;\n}', [
      mc('Space inside the border is…', ['padding', 'margin', 'gap', 'outline'], 'Padding is inside.'),
      mc('Space outside the border is…', ['margin', 'padding', 'border', 'width'], 'Margin is outside.'),
      ty('Which property rounds corners?', 'border-radius', 'border-radius softens corners.'),
      mc('Which includes padding and border in width?', ['box-sizing: border-box', 'box-sizing: content-box', 'display: block', 'width: auto'], 'border-box makes sizing predictable.'),
      ty('With width 100px and padding 10px (content-box), what is the total width in px?', '120', '100 + 10 left + 10 right.')]),
    level('Flexbox and responsive', ['display: flex lines items up in a row.', 'Media queries adapt the page to small screens.'], '.row {\n  display: flex;\n  gap: 12px;\n}\n@media (max-width: 600px) {\n  .row { flex-direction: column; }\n}', [
      mc('Which turns on flexbox?', ['display: flex', 'flex: on', 'position: flex', 'layout: flex'], 'Set it on the parent.'),
      mc('In a row, which centers items horizontally?', ['justify-content: center', 'align-items: center', 'text-align: flex', 'float: center'], 'justify-content works on the main axis.'),
      ty('Which property adds space between flex items?', 'gap', 'gap spaces items evenly.'),
      mc('Which stacks flex items vertically?', ['flex-direction: column', 'flex-direction: row', 'flex-wrap: none', 'display: stack'], 'column flips the main axis.'),
      od('Order this media query.', ['@media (max-width: 600px) {', '  body {', '    font-size: 15px;', '  }', '}'], 'The rule sits inside the query.')])]},
  { id: 'java', name: 'Java', tag: 'Strong and structured', hue: 'd', levels: [
    level('Hello Java', ['Java code lives inside classes. A program starts in main.'], 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello");\n  }\n}', [
      mc('Which prints a line?', ['System.out.println("Hi");', 'print("Hi")', 'console.log("Hi");', 'echo "Hi";'], 'System.out.println prints a line.'),
      mc('Where does a Java program start?', ['main', 'start', 'init', 'run'], 'The main method is the entry point.'),
      mc('What ends most statements?', [';', ':', '.', ','], 'Semicolons end statements.'),
      ty('What does this print?', '8', '5 + 3 = 8.', 'System.out.println(5 + 3);'),
      od('Order the program.', ['public class Main {', '  public static void main(String[] args) {', '    System.out.println("Go");', '  }', '}'], 'Class, main, statement.')]),
    level('Types', ['Every variable has a type: int, double, boolean, String.'], 'int age = 20;\ndouble price = 9.5;\nString name = "Mia";', [
      mc('Which type stores whole numbers?', ['int', 'double', 'String', 'boolean'], 'int is for integers.'),
      mc('Which type stores true or false?', ['boolean', 'int', 'char', 'String'], 'boolean has two values.'),
      ty('What does this print?', '3', 'Integer division drops the decimals.', 'int a = 7;\nSystem.out.println(a / 2);'),
      ty('What does this print?', '3.5', 'A double keeps decimals.', 'double a = 7;\nSystem.out.println(a / 2);'),
      mc('Which declaration is correct?', ['String s = "a";', 'string s = "a";', "String s = 'a';", 's String = "a";'], 'String is capitalized and uses double quotes.')]),
    level('Conditions', ['if checks a boolean expression in parentheses.'], 'if (score >= 50) {\n  System.out.println("Pass");\n}', [
      mc('Which means "and"?', ['&&', '||', '!', '&='], '&& is logical and.'),
      mc('Which means "or"?', ['||', '&&', '??', '!='], '|| is logical or.'),
      ty('What does this print?', 'No', '4 is not greater than 9.', 'int x = 4;\nif (x > 9) System.out.println("Yes");\nelse System.out.println("No");'),
      ty('What does this print?', 'false', '! flips the value.', 'System.out.println(!true);'),
      od('Order this if.', ['int n = 1;', 'if (n > 0) {', '  System.out.println("ok");', '}'], 'Declare before testing.')]),
    level('Loops', ['for repeats a known number of times; while repeats on a condition.'], 'for (int i = 0; i < 3; i++) {\n  System.out.println(i);\n}', [
      ty('What does this print?', '6', '1+2+3 = 6.', 'int s = 0;\nfor (int i = 1; i <= 3; i++) s += i;\nSystem.out.println(s);'),
      ty('What does this print?', '8', 'n doubles: 2, 4, 8.', 'int n = 1;\nwhile (n < 5) n *= 2;\nSystem.out.println(n);'),
      mc('Which loop always runs at least once?', ['do-while', 'while', 'for', 'for-each'], 'do-while checks at the end.'),
      mc('Which skips to the next turn?', ['continue', 'break', 'skip', 'pass'], 'continue jumps ahead.'),
      od('Order this loop.', ['int i = 0;', 'while (i < 2) {', '  i++;', '}'], 'Setup, condition, body.')]),
    level('Methods and arrays', ['Methods are reusable actions. Arrays have a fixed size.'], 'static int twice(int n) {\n  return n * 2;\n}\nint[] a = {1, 2, 3};', [
      mc('Which return type means "returns nothing"?', ['void', 'null', 'empty', 'none'], 'void returns no value.'),
      ty('What does this print?', '5', 'Index 0 is the first item.', 'int[] a = {5, 6};\nSystem.out.println(a[0]);'),
      ty('What does this print?', '3', 'length is a field on arrays.', 'int[] a = {1, 2, 3};\nSystem.out.println(a.length);'),
      mc('Which keyword sends a value back?', ['return', 'send', 'yield', 'back'], 'return gives the result.'),
      od('Order this method.', ['static int inc(int n) {', '  return n + 1;', '}'], 'Signature, body, brace.')])]},
];
