const fs = require('fs');
const path = require('path');

const[, , cmds, ...args] = process.argv;

const location = path.join(__dirname, 'task.json');

// console.log(__dirname, location);

if(!fs.existsSync(location)){
    // console.log('file not present')
    fs.writeFileSync(location, JSON.stringify([], null, 2));
    console.log('newFile is created');
}

function add(){
    fs.readFile(location, (error, data)=>{
        if(error){
            console.log(error);
            return;
        }
        try{
            const parsedData = JSON.parse(data);
            // console.log(parsedData);
            if(cmds === 'add'){
                const taskName = args.join('');
                if(!taskName){
                    console.log("Please Specify the task name");
                    return;
                }
                const idNew = Date.now();
                const newDate = new Date().toLocaleString('en', {
                    day : '2-digit',
                    month: 'short',
                    year: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second:'2-digit'
                });
                const newData = {id: idNew, task: taskName, status: 'todo', date: newDate, lastUpdate: newDate};
                parsedData.push(newData);

                fs.writeFile(location, JSON.stringify(parsedData, null, 2), (error) =>{
                    if(error){
                        console.log("OOPS!!!", error);
                        return;
                    }else{
                        console.log(`Task ${taskName} is added`);
                    }
                });
            }
        }catch(parseError){
            console.log(parseError);
        }
    })
}

function update(){
    const data = fs.readFileSync(location, 'utf-8');
    const tasked = JSON.parse(data);
    const id = Number(args[0]);
    const newTask = args.slice(1).join(' ');
    const idIndex = tasked.findIndex(item => item.id === id);
    if(idIndex === -1){
        console.log(`Task ${id} not found`) 
        return
    }else{
        tasked[idIndex].task = newTask;
        // tasked[idIndex].lastUpdate = new Date(Date.now());
        const newDate = new Date().toLocaleString('en',{
            day : '2-digit',
            month: 'short',
            year: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second:'2-digit'
        });
        tasked[idIndex].lastUpdate = newDate;

        fs.writeFileSync(location, JSON.stringify(tasked, null,2));
        console.log(`TASK edited with id - ${id}`);
    }
}


function deleteTask(){
    const data = fs.readFileSync(location, 'utf-8');
    const task = JSON.parse(data);
    const id = Number(args[0]);
    const isPresent = task.findIndex(item => item.id === id);
    if(isPresent === -1){
        console.log(`Task ${id} not found`) 
        return        
    }else{
        task.splice(isPresent, 1);
        fs.writeFileSync(location, JSON.stringify(task, null, 2), 'utf-8');
        console.log(`Task with id - ${id} is deleated successfully`)
    }
}

function doneOrInProgress(){
    const data = fs.readFileSync(location,'utf-8');
    const task = JSON.parse(data);
    const id = Number(args[0]);
    const isPresent = task.findIndex(item => item.id === id);
    if(isPresent === -1){
        console.log(`Task ${id} not found`) 
        return        
    }else{
        const status = cmds === 'mark-done'? 'done':'in-progress';
        task[isPresent].status = status;
        task[isPresent].lastUpdate = new Date().toLocaleString('en',{
            day : '2-digit',
            month: 'short',
            year: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second:'2-digit'
        });
        fs.writeFileSync(location, JSON.stringify(task, null, 2));
        console.log(`Task id - ${id} is set to - ${status}`);
    }
}

function list(){
    console.log("Your TO-DO List is")
    const data = fs.readFileSync(location,'utf-8');
    const task = JSON.parse(data);
    if(task.length === 0){
        console.log("No task are found. Your To-Do list is empty"); 
        return;
    }
    task.forEach(list =>{
        let line = `ID: ${list.id}\nTask: ${list.task}\nStatus: ${list.status}\nCreateDate: ${list.date}`;
        if(list.lastUpdate){
            line = line + `\nUpdatedAt: ${list.lastUpdate}`;
        }
        console.log(line+'\n----------------------------------------------\n');
    })
}
switch (cmds) {
  case 'add':
    add();
    break;

  case 'update':
    update();
    break;

  case 'delete':
    deleteTask();
    break;

  case 'mark-done':
  case 'mark-in-progress':
    doneOrInProgress();
    break;

  case 'list':
    list();
    break;

  default:
    console.log(`
            Invalid command!

                Available commands:
                add <task>            ➜ Add a new task
                update <id> <task>    ➜ Update a task
                delete <id>           ➜ Delete a task
                mark-done <id>        ➜ Mark a task as done
                mark-in-progress <id> ➜ Mark a task as in progress
                list                  ➜ Show all tasks
        `);
    break;
}
