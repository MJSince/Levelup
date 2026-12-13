import more from "./python-more.js";
// One learning path = worlds > missions. Each mission has a hidden Python test that runs after the
// learner's code. Tests call the learner's functions with several inputs (so hard-coding fails),
// and can read `out` (printed text) and `src` (the learner's source code).
const base = {
  id: "python", icon: "🐍", title: "Python: Cadet to Commander",
  worlds: [
    { id: "w1", title: "World 1: Orbital Academy", story: "You've just enrolled at the Orbital Academy. Commander Ada will test every skill you have.",
      missions: [
        { id: "print", name: "First Contact", skill: "print()", xp: 50,
          story: "Commander Ada: 'Rookie, prove your terminal is alive.'",
          learn: `<code>print()</code> shows text on screen. Text goes inside quotes: <code>print("Hi")</code>.`,
          goal: `Print exactly: <code>Mission accepted</code>`,
          starter: `# Write your first line of Python below\n`,
          hints: [`Use print(...) with your text inside quotes.`, `print("Mission accepted")`],
          test: `assert out.strip() == "Mission accepted", "Print exactly: Mission accepted (check spelling and capitals)"` },
        { id: "vars", name: "Fuel Check", skill: "Variables and math", xp: 60,
          story: "Your shuttle burns fuel every day. Mission control needs what's left.",
          learn: `A variable is a named box: <code>fuel = 100</code>. Python does math with <code>+ - * /</code>, and you can store results in new variables.`,
          goal: `Set <code>remaining</code> to the fuel left after <code>days</code> days of burning <code>burn</code> per day, then print it.`,
          starter: `fuel = 100\nburn = 12\ndays = 5\n# remaining = ?\n`,
          hints: [`Total burned = burn * days.`, `remaining = fuel - burn * days, then print(remaining)`],
          test: `assert remaining == 40, "remaining should be 40"\nassert "burn" in src and "days" in src, "Use the variables, don't type the answer directly"\nassert out.strip() == "40", "Print remaining too"` },
        { id: "fstr", name: "Name Badge", skill: "Functions and strings", xp: 70,
          story: "The quartermaster prints a badge for every cadet.",
          learn: `A function packages code: <code>def hi(x):</code> then an indented body. <code>return</code> hands a value back. An f-string mixes text and variables: <code>f"Hi {name}"</code>, and <code>.upper()</code> makes text uppercase.`,
          goal: `Write <code>badge(name, rank)</code> returning the rank and name joined by a space, in uppercase: <code>CAPTAIN NOVA</code>.`,
          starter: `def badge(name, rank):\n    pass\n`,
          hints: [`Build the text with f"{rank} {name}", then call .upper() on it.`, `return f"{rank} {name}".upper()`],
          test: `assert badge("nova", "captain") == "CAPTAIN NOVA", "badge('nova', 'captain') should give 'CAPTAIN NOVA'"\nassert badge("Kai", "pilot") == "PILOT KAI", "Try badge('Kai', 'pilot')"` },
        { id: "if", name: "Gatekeeper", skill: "if / elif / else", xp: 80,
          story: "The airlock only opens for the right clearance level.",
          learn: `<code>if</code> runs code only when a condition is true. Chain more checks with <code>elif</code> and finish with <code>else</code>. Compare with <code>&gt;= &lt; ==</code>.`,
          goal: `Write <code>access(level)</code>: level 5 or more returns <code>"granted"</code>, 2 to 4 returns <code>"guest"</code>, below 2 returns <code>"denied"</code>.`,
          starter: `def access(level):\n    pass\n`,
          hints: [`Check the highest level first with if, then elif for the middle band.`, `if level >= 5: return "granted" / elif level >= 2: return "guest" / else: return "denied"`],
          test: `for lv, want in [(9,"granted"),(5,"granted"),(4,"guest"),(2,"guest"),(1,"denied"),(0,"denied")]:\n    assert access(lv) == want, f"access({lv}) should be {want!r}, got {access(lv)!r}"` }
      ] },
    { id: "w2", title: "World 2: Loop Labyrinth", story: "Deep in the station, the corridors repeat. Only loops and collections will get you out.",
      missions: [
        { id: "for", name: "Fuel Pump", skill: "for loops", xp: 90,
          story: "The pump must add up every canister, one by one.",
          learn: `A <code>for</code> loop repeats code: <code>for i in range(3):</code> runs with i = 0, 1, 2. <code>range(1, 4)</code> gives 1, 2, 3.`,
          goal: `Write <code>total(n)</code> that adds 1 + 2 + ... + n using a loop and returns it. <code>total(4)</code> is 10.`,
          starter: `def total(n):\n    result = 0\n    # loop here\n    return result\n`,
          hints: [`range(1, n + 1) gives every number from 1 to n.`, `for i in range(1, n + 1): result += i`],
          test: `assert "for" in src or "while" in src, "Use a loop!"\nfor n, want in [(1,1),(4,10),(10,55),(100,5050),(0,0)]:\n    assert total(n) == want, f"total({n}) should be {want}, got {total(n)}"` },
        { id: "list", name: "Leaderboard", skill: "Lists", xp: 100,
          story: "The cadet leaderboard needs its top three scores.",
          learn: `Lists hold many values: <code>[5, 2, 9]</code>. <code>sorted(x, reverse=True)</code> returns a new list, biggest first. Slicing <code>x[:2]</code> takes the first two items.`,
          goal: `Write <code>top3(scores)</code> returning the 3 highest scores, biggest first, without changing the original list.`,
          starter: `def top3(scores):\n    pass\n`,
          hints: [`sorted() makes a new list; .sort() changes the original.`, `return sorted(scores, reverse=True)[:3]`],
          test: `s = [5, 90, 12, 77, 40]\nassert top3(s) == [90, 77, 40], "top3([5,90,12,77,40]) should be [90, 77, 40]"\nassert s == [5, 90, 12, 77, 40], "Don't change the original list: use sorted(), not .sort()"\nassert top3([3, 1]) == [3, 1], "It should also work with fewer than 3 scores"` },
        { id: "dict", name: "Letter Census", skill: "Dictionaries", xp: 110,
          story: "Intercepted signals must be counted letter by letter.",
          learn: `A dict maps keys to values: <code>d = {"a": 1}</code>. <code>d.get(key, 0)</code> reads a value with a default, and <code>d[key] = ...</code> sets one.`,
          goal: `Write <code>census(word)</code> returning a dict of letter counts: <code>census("aab")</code> is <code>{'a': 2, 'b': 1}</code>.`,
          starter: `def census(word):\n    counts = {}\n    # loop here\n    return counts\n`,
          hints: [`Loop over the word; for each letter add 1 to its count.`, `counts[ch] = counts.get(ch, 0) + 1`],
          test: `assert census("aab") == {"a": 2, "b": 1}, "census('aab') should be {'a': 2, 'b': 1}"\nassert census("") == {}, "An empty word gives an empty dict"\nassert census("banana") == {"b": 1, "a": 3, "n": 2}, "Check 'banana'"` },
        { id: "fizz", name: "The Fizz Vault", skill: "Loops plus logic", xp: 200, boss: true,
          story: "The vault door speaks in numbers. Say the right word for each one and it opens.",
          learn: `Combine loops and conditions. <code>n % 3 == 0</code> means n is a multiple of 3. Check the "both" case first, or it will never run.`,
          goal: `Write <code>fizz(n)</code> returning a list for 1..n: <code>"Fizz"</code> for multiples of 3, <code>"Buzz"</code> for multiples of 5, <code>"FizzBuzz"</code> for both, otherwise the number itself.`,
          starter: `def fizz(n):\n    pass\n`, hints: [],
          test: `assert fizz(5) == [1, 2, "Fizz", 4, "Buzz"], "fizz(5) should be [1, 2, 'Fizz', 4, 'Buzz']"\nr = fizz(15)\nassert r[14] == "FizzBuzz" and r[2] == "Fizz" and r[9] == "Buzz", "Check the values for 3, 10 and 15"\nassert fizz(0) == [], "fizz(0) is an empty list"\nassert len(fizz(100)) == 100, "fizz(100) should have 100 items"` }
      ] },
    { id: "w3", title: "World 3: Reactor Core", story: "The reactor is failing. Real engineers debug, handle errors, and build things.",
      missions: [
        { id: "debug", name: "Bug Hunt", skill: "Debugging", xp: 120,
          story: "The ship's average-speed computer is giving nonsense numbers.",
          learn: `Debugging means reading what code <i>actually</i> does. Run it, compare with what you expected, and trace the variables line by line.`,
          goal: `<code>average([2, 4, 6])</code> should return <code>4.0</code>. Fix the code below (it has 2 bugs).`,
          starter: `def average(nums):\n    total = 1\n    for n in nums:\n        total += n\n    return total / (len(nums) - 1)\n`,
          hints: [`Run print(average([2, 4, 6])) and see what comes out.`, `A sum should start at 0, and the average divides by len(nums).`],
          test: `assert average([2, 4, 6]) == 4.0, "average([2, 4, 6]) should be 4.0"\nassert average([10]) == 10.0, "average([10]) should be 10.0"\nassert average([1, 2]) == 1.5, "average([1, 2]) should be 1.5"` },
        { id: "try", name: "Safe Landing", skill: "Error handling", xp: 130,
          story: "Bad sensor data keeps crashing the landing program.",
          learn: `Errors are exceptions. <code>try:</code> runs risky code and <code>except ValueError:</code> catches the failure. <code>int("x")</code> raises a ValueError.`,
          goal: `Write <code>safe_int(text)</code>: return the whole number if <code>text</code> is valid, otherwise <code>None</code>. It must never crash.`,
          starter: `def safe_int(text):\n    pass\n`,
          hints: [`Put int(text) inside try and return None inside except.`, `try: return int(text) / except ValueError: return None`],
          test: `assert safe_int("42") == 42, "safe_int('42') should be 42"\nassert safe_int("-7") == -7, "safe_int('-7') should be -7"\nassert safe_int("abc") is None, "safe_int('abc') should be None"\nassert safe_int("") is None, "Empty text should give None"\nassert "try" in src and "except" in src, "Use try/except"` },
        { id: "class", name: "Robot Rebellion", skill: "Classes (OOP)", xp: 250, boss: true,
          story: "A rogue robot needs a brain, or the station is lost.",
          learn: `A class bundles data and actions. <code>__init__</code> sets up each new object, and <code>self</code> is the object itself: <code>self.battery = 100</code>. Methods are functions inside the class.`,
          goal: `Build <code>class Robot</code>. <code>Robot(name)</code> starts with <code>battery = 100</code>. <code>move(steps)</code> costs 2 battery per step, never going below 0. <code>status()</code> returns text like <code>"Zed: 80%"</code>.`,
          starter: `class Robot:\n    pass\n`, hints: [],
          test: `r = Robot("Zed")\nassert r.battery == 100 and r.name == "Zed", "A new robot has its name and battery 100"\nr.move(10)\nassert r.battery == 80, "move(10) costs 20 battery, leaving 80"\nassert r.status() == "Zed: 80%", "status() should be 'Zed: 80%'"\nr.move(100)\nassert r.battery == 0, "Battery never goes below 0"\nassert Robot("Bo").battery == 100, "Each robot has its own battery"` }
      ] }
  ]
};

base.worlds.push(...more.worlds);
base.worlds.forEach(w => (w.bonus = more.bonus[w.id] || []));
base.surprises = more.surprises;
export default base;
