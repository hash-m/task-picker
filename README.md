# task-picker
A simple and lightweight task picker that picks a mix of leisure and productive tasks, with weighted randomness to ensure variety between days.

> Note: this is an early version, just to get the ball moving.

# Setup
this is purposely built for MacOS and iOS

1. Install Node.js
2. Download Scriptable (https://apps.apple.com/us/app/scriptable/id1405459188)
3. Put files into Scriptable folder in your iCloud account
4. Run with Node.js on Mac or Scriptable on iPhone


# Configuration
- update the JSON to add your own tasks
- inside task-picker.js, you can add or alter any rules using lambda functions.
- you can edit the number of tasks to pick inside task-picker.js with MAX_TASKS