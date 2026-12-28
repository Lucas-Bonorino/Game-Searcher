const connection = require('./connection');

class queryWrapper {
    constructor(tableName){
        this.tableName=tableName;
        this.num=1;
        this.args=new Array();
        this.queryString='';
    }

    logQuery()
    {
        console.log(this.queryString, this.args);
    }

    Filter()
    {
        this.queryString+=" where ";

        return (this);
    }

    addFilter(filter)
    {
        let preparationValue=`$${this.num}`;

        if(filter.modifier)
            preparationValue= `${filter.modifier}($${this.num})`; 
        
        this.queryString+=`${filter.column} ${filter.operation} ${preparationValue}`;
        this.num+=1;
        this.args.push(filter.value);
        
        return (this);
    }

    Or()
    {
        this.queryString+=" or ";
        return (this);
    }

    And()
    {
        this.queryString+= " and ";
        return (this);
    }

    addFiltersALL(filters)
    {
        if(filters.length)
        {
            this.Filter();

            filters.forEach(filter => {
                this.addFilter(filter).And();
            });

            const indexLastAnd=this.queryString.lastIndexOf('and');
            this.queryString=this.queryString.slice(0, indexLastAnd);
        }
        
        return(this);
    }

    addFiltersANY(filters)
    {
        if(filters.length)
        {
            this.Filter();
        
            filters.forEach(filter => {
                this.addFilter(filter).Or();
            });

            const indexLastOr=this.queryString.lastIndexOf('or');
            this.queryString=this.queryString.slice(0, indexLastOr);
        }

        return(this);
    }

    addFilters(filters, option)
    {
        switch(option){
            case 'ANY': this.addFiltersANY(filters); break;
            case 'ALL': this.addFiltersALL(filters); break;
            default:    this.addFiltersANY(filters); break;
        }

        return(this);
    }

    Sort(orderBy) 
    {
        if (orderBy)
        {
            this.queryString += `ORDER BY ${orderBy} `;
        }

        return(this);
    }

    Order(orderProgression) 
    {
        if(orderProgression)
        {
            this.queryString += `${orderProgression} `;
        }

        return (this);
    }

    Limit(limit) 
    {
        if(limit)
        {
            this.queryString += `LIMIT $${this.num} `;
            this.num += 1;
            this.args.push(Math.max(limit * 1, 1));
        }

        return (this);
    }

    Paginate(page, limit) 
    {
        if(page)
        {
            const page_num = Math.max((page * 1) - 1, 0);
            const limit_num = Math.max((limit * 1) || 100, 1);

            const num_skip_rows = page_num * limit_num;

            this.queryString += `OFFSET $${this.num} `;
            this.num += 1;
            this.args.push(num_skip_rows);
        }

        return (this);
    }

    Create(columns)
    {   
        let columnNames='';
        if(columns)
            columnNames='('+columns.join(',')+')'

        this.queryString=`INSERT INTO ${this.tableName} ${columnNames} VALUES `;
        
        return(this);
    }

    Delete()
    {
        this.queryString=`DELETE FROM ${this.tableName} `;

        return(this);
    }

    Update()
    {
        this.queryString=`UPDATE ${this.tableName} set `;
        
        return(this);
    }

    Read(columns)
    {   
        let columnNames='*';

        if(columns)
            columnNames=columns.join(',');

        this.queryString=`SELECT ${columnNames} FROM ${this.tableName} `;
        return(this);
    }

    Returning(columns)
    {
        let columnNames='*';

        if(columns)
            columnNames=columns.join(',');

        this.queryString+=` RETURNING ${columnNames}`;

        return(this);
    }

    addFunction(update)
    {
        let updateString=` ${update.function.operation}(`;

        update.function.args.forEach(arg=>{
            if(arg.type==='col'){
                updateString+=` ${arg.value},`
            }
            else{
                updateString+=` $${this.num},`;
                this.num+=1;
                this.args.push(arg.value)
            }
        })

        const lastComma=updateString.lastIndexOf(',');
        updateString=updateString.slice(0, lastComma);

        updateString+=')';

        this.queryString+=updateString;

        return(this);
    }

    addOperator(update)
    {
        let operandStrings=[];

        update.operands.forEach(operand=>{
            if(operand.type==='col')
                operandStrings.push(` ${operand.value}`);
            else{
                operandStrings.push(` $${this.num} `);
                this.num+=1;
                this.args.push(operand.value);
            }
        })

        this.queryString+=` ${operandStrings[0]} ${update.operator} ${operandStrings[1]} `;

        return(this);
    }

    substituteValue(update)
    {
        this.queryString+=` $${this.num} `;
        this.num+=1;
        this.args.push(update.value);
    }

    addUpdate(update)
    {   
        this.queryString+=` ${update.column}=`;
       
        if(update.function) this.addFunction(update);
        if(update.operator) this.addOperator(update);
        if(update.value) this.substituteValue(update);

        this.queryString+=',';

        return(this);
    }

    structureStoredProcedure(storedProcedureBaseString, storedProcedureArgs)
    {
        this.queryString = storedProcedureBaseString;

        for (const [argName, argValue] of Object.entries(storedProcedureArgs)){
            this.args.push(argValue)
        }

        return(this);
    }

    addUpdates(updateList)
    {
        updateList.forEach(update=>{
            this.addUpdate(update);
        });

        const lastComma=this.queryString.lastIndexOf(',');
        this.queryString=this.queryString.slice(0, lastComma);

        return(this);
    }



    endQuery()
    {
        this.queryString+=';';
        
        this.queryString.replaceAll(/ +/g, ' ');

        return(this);
    }

    addValues(values)
    {
        this.queryString+='(';

        values.forEach(value=>{
            this.queryString+=`$${this.num},`;
            this.num+=1;
            this.args.push(value);
        })

        const lastComma=this.queryString.lastIndexOf(',');
        this.queryString=this.queryString.slice(0, lastComma);

        this.queryString+=')';

        return(this);
    }

    async Query()
    {
        const client = await connection.connect();
        let answer;
        
        if(process.env.NODE_ENV==='development')
            this.logQuery();

        try{
            answer= {data: (await client.query(this.queryString, this.args)).rows, succeded: true};
        }
        catch(err){

            if(process.env.NODE_ENV==='development')
                console.log(err);

            const errorMsg = err.detail.replace("Key ", "").replaceAll(/[()]/g, "").replace(/[_=]/g, " ");

            answer={data: errorMsg , succeded: false};
        }

        client.release();

        return(answer);
    }
}

module.exports=queryWrapper;