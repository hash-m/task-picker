const MAX_TASKS = 3;

const categoryRules = {
  leisure : (count) => count < 1,
  work : (count) => count < 1,
  mandatory_work : () => true
};

const tasks = [
    {task : "work on a portfolio project", category : "mandatory_work", weight : 99999},
    {task : "play some games", category : "leisure", weight : 1/3},
    {task : "watch stuff from your 'watchlist'", category : "leisure", weight : 1/3},
    {task : "read something from your 'readlist'", category : "leisure", weight : 1/3},
    {task : "do some l/neetcode puzzles", category : "work", weight : 1/3},
    {task : "read cracking the coding interview", category : "work", weight : 1/3},
    {task : "work on fight on", category : "work", weight: 1/3}
];

function get_total_weight() {
  let total = 0;

  for (const task of tasks) {
    if (task.category.includes("mandatory")) continue;

    total += task.weight;
  }

  return total;
}

function pick_tasks() {
    const result = [];
    const categoryCount = {};
    const pool = [...tasks];

    while (result.length < MAX_TASKS && pool.length > 0) {
        const total = result.length === 0 ? get_total_weight() : pool.reduce((s, t) => s + t.weight, 0);
        const rand = Math.random() * total;

        let acc = 0;
        let pickedIndex = -1;

        for (let i = 0; i < pool.length; i++) {
            acc += pool[i].weight;
            if (acc > rand) {
                pickedIndex = i;
                break;
            }
        }

        if (pickedIndex === -1) continue;

        const picked = pool[pickedIndex];
        const count = categoryCount[picked.category] || 0;

        if (categoryRules[picked.category](count)) {
            result.push(picked);
            categoryCount[picked.category] = count + 1;
        }

        pool.splice(pickedIndex, 1);
    }

        return result;
}

const todays_tasks = pick_tasks();
console.log("Today's tasks:");
for (const task of todays_tasks){
    console.log(task.task);
}