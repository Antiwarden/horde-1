function Test () {
  print("ÿc8TESTING");

  let c;

  function KeyDown (key) {
    if (key === 45) {
      c = true;
    }
  }

  addEventListener("keydown", KeyDown);

  while (true) {
    if (c) {
      try {
        test();
      } catch (e) {
        print("faile");
        print(e + " (" + e.fileName + " :: " + e.lineNumber + ")");
      }

      c = false;
    }

    delay(10);
  }
}

function test () {
  print("test");
  print("done");
}
