// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: magic;
const MAX_TASKS = 3;
const WEIGHT_BUMP = 0.075

let isIOS = false
let execSync;
let fs;

if (typeof Device !== "undefined") {
    isIOS = Device.isPhone() || Device.isPad(); 
}
else {
    execSync = require("child_process").execSync;
    fs = require("fs");
}

const categoryRules = {
    leisure : (count) => count < 1,
    work : (count) => count < 1,
    mandatory_work : () => true
};

let json_output;
let tasks;

const storage = isIOS ? {
    read : () => {
        const fm = FileManager.iCloud();
        const path = fm.joinPath(fm.documentsDirectory(), "memory.json");
        return JSON.parse(fm.readString(path));
    },

    write : (data) => {
        const fm = FileManager.iCloud();
        const path = fm.joinPath(fm.documentsDirectory(), "memory.json");
        fm.writeString(path, JSON.stringify(data, null));
    }
} : {
    read: () => JSON.parse(fs.readFileSync("memory.json", "utf8")),
    write: (data) => fs.writeFileSync("memory.json", JSON.stringify(data, null))
};

json_output = storage.read();

function get_total_weight(tasks) {
    let total = 0;

    for (const task of tasks) {
        if (task.category.includes("mandatory")) continue;

        total += task.weight;
    }

    return total;
}

function readjust_weighting(selected_tasks,tasks){
    for (const task of tasks){
        if (task.category.includes("mandatory")) continue;

        if (selected_tasks.some(t => t.task_name === task.task_name))
            task.weight = Math.max(0.05,task.weight -= WEIGHT_BUMP);
        else 
            task.weight = Math.min(1,task.weight += WEIGHT_BUMP);
        
    }
}

function pick_tasks(tasks) {
    const result = [];
    const categoryCount = {};
    const pool = [...tasks];

    while (result.length < MAX_TASKS && pool.length > 0) {
        const total = get_total_weight(pool);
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

async function create_reminder(tasks){
    for (const task of tasks)
        if (isIOS) {
            const reminder = new Reminder();
            reminder.title = task.task_name;

            try {
                let calendar = await Calendar.defaultForReminders();
                reminder.calendar = calendar;
                await reminder.save();
            } catch (error) {
                console.log(`failed to save reminder: ${error}`);
            }

        } else { //https://gist.github.com/n8henrie/c3a5bf270b8200e33591
            execSync(`osascript -e 'tell app "Reminders" to make new reminder with properties {name:"${task.task_name}"}'`);
        }
    
}

const today = new Date().toISOString().split("T")[0];
if (json_output.last_updated === today) {
    console.log("Tasks already generated today, check your reminders.");
    process.exit();
}

json_output.last_updated = today;

tasks = [...json_output.tasks];

const todays_tasks = pick_tasks(tasks);
console.log("Today's tasks:");
for (const task of todays_tasks){
    console.log(task.task_name);
}
create_reminder(todays_tasks)
readjust_weighting(todays_tasks,tasks)
storage.write(json_output)