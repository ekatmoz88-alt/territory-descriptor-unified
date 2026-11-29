# SQLiteCommandEx<T> — command execution and result mapping

**Source file:** `DbStationary.Data/SQLiteCommandEx.cs`  
**Type:** `DbStationary.Data.SQLiteCommandEx<T>` (partial class)  
**Provider:** `System.Data.SQLite`

## Purpose

`SQLiteCommandEx<T>` is a generic wrapper around an ADO.NET `DbCommand`. It creates a SQLite command, assigns a connection, accepts command text and transaction settings, executes SQL, and optionally maps rows to objects of type `T`.

Parameter-construction methods are implemented in the companion partial declaration: [SQLiteCommandEx<T> — parameter helpers](SQLiteCommandEx_Params.md).

## Construction and configuration

The parameterless constructor is private. The public constructor that accepts only command text creates a command and obtains its connection through `ConnectionFactory.GetConnection()`. The second public constructor accepts an existing `DbConnection`.

The wrapper exposes fluent configuration methods:

- `SetConnection` — replaces the command connection.
- `SetTransaction` — assigns a transaction.
- `SetCommandText` — replaces the SQL command text.
- `SetCommandType` — sets the ADO.NET command type.
- `SetMap` — stores a delegate that maps a `SQLiteDataReaderEx` row to `T`.

Each configuration method returns the current wrapper instance.

## Execution methods

| Method | Observed behavior |
| --- | --- |
| `AsList()` | Executes a reader, maps every row through `_mapper`, and returns an `IList<T>`. Throws `NullReferenceException` if no mapper is configured. |
| `AsEnumerable()` | Executes a reader and yields mapped rows as `IEnumerable<T>`. The reader and command are enclosed in `using` scopes within the iterator. |
| `AsSingle()` | Reads and maps the first row; returns `default(T)` when there is no row. |
| `AsSingle(params object[] list)` | Resets parameter values by position, then reads and maps the first row. |
| `AsDataReader()` | Calls `ExecuteReader()` and returns the reader. The source places the reader in a `using` block before returning it. |
| `AsScalar()` | Executes `ExecuteScalar()` and casts the result to `T`. |
| `AsScalar(params object[] list)` | Resets parameter values by position and executes `ExecuteScalar()`. |
| `AsNonQuery()` | Executes `ExecuteNonQuery()`; intended for statements such as INSERT, UPDATE and DELETE. |
| `AsNonQuery(params object[] list)` | Resets parameter values by position and executes `ExecuteNonQuery()`. |

The overloads that accept a parameter list reuse the command and update existing parameter values. The supplied values must follow the same order in which the parameters were added.

## Parameter reset and null handling

`ResetParams` iterates through the supplied values and assigns each value to the parameter at the same index. It uses `Debug.Assert` to check that the number of supplied values equals the number of command parameters. There is no explicit runtime argument validation in this method.

`SetParamValue` converts a C# `null` reference to `DBNull.Value`. `SetGuidParamValue` is a separate helper: it returns `DBNull.Value` for null and otherwise returns `value.ToString()`.

The parameter-building API is documented separately in [SQLiteCommandEx_Params.md](SQLiteCommandEx_Params.md).

## Resource handling and implementation notes

- `AsList`, parameterless `AsSingle`, `AsScalar` and `AsNonQuery` dispose the command through a `using` block.
- The parameter-list overloads of `AsSingle`, `AsScalar` and `AsNonQuery` do not dispose the command in the method body. The wrapper implements `IDisposable`; `Dispose()` disposes the underlying command.
- `AsDataReader` returns a reader from inside a `using` scope. As written, the reader is disposed as the method exits; callers should not treat the returned reader as a live reader.
- `SetCommandText` updates `_command.CommandText`, but does not update the private `_commandText` field. Debug output that uses `_commandText` can therefore show the original constructor text after the command text is changed.
- `AsSingle`, `AsList` and `AsEnumerable` require a mapper. The code checks this condition and throws `NullReferenceException` when it is absent.
- The class logs command text through `Debug.WriteLine`; the listing does not show parameter values being logged.

These notes describe the supplied source code. They are not runtime test results.

## Relationship to the SQLite data layer

`SQLiteCommandEx<T>` uses `ConnectionFactory` when the constructor is called without an explicit connection. Query rows are exposed through `SQLiteDataReaderEx`, while `SQLiteMaps` contains static methods that map reader columns to application model objects.

- [ConnectionFactory — connection creation](ConnectionFactory.md)
- [SQLiteDataReaderEx.cs — typed reader access](SQLiteDataReaderEx.cs)
- [SQLiteMaps.cs — model mapping](SQLiteMaps.cs)
- [Parameter helper partial class](SQLiteCommandEx_Params.md)

## Source code

The listing below is the version stored in this repository.

```csharp
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.Common;
using System.Data.SQLite;
using System.Diagnostics;

namespace DbStationary.Data
{
    public partial class SQLiteCommandEx<T> : IDisposable
    {
        public delegate T ResultMapDelegate(SQLiteDataReaderEx reader);

        protected readonly DbCommand _command;
        private readonly string _commandText;
        protected ResultMapDelegate _mapper;

        /// <summary>
        /// Creates a new FluentCommand
        /// </summary>
        private SQLiteCommandEx()
        {
            _command = CreateCommand();
            _command.Connection = CreateConnection();
        }

        public SQLiteCommandEx(string commandText)
            : this()
        {
            _command.CommandText = commandText;
            _commandText = commandText;
        }

        public SQLiteCommandEx(string commandText, DbConnection connection)
        {
            _command = CreateCommand();
            _command.Connection = connection;
            _command.CommandText = commandText;
            _commandText = commandText;
        }

        public SQLiteCommandEx<T> SetConnection(DbConnection connection)
        {
            _command.Connection = connection;
            return this;
        }

        protected DbCommand CreateCommand()
        {
            return new SQLiteCommand();
        }

        protected DbConnection CreateConnection()
        {
            return ConnectionFactory.GetConnection();
        }

        /// <summary>
        /// Takes the function that maps the DataReader to an actual object
        /// </summary>
        public SQLiteCommandEx<T> SetMap(ResultMapDelegate resultMapDelegate)
        {
            _mapper = resultMapDelegate;
            return this;
        }

        public SQLiteCommandEx<T> SetTransaction(DbTransaction transaction)
        {
            _command.Transaction = transaction;
            return this;
        }

        /// <summary>
        /// Sets the command text for the internal command object
        /// </summary>
        public SQLiteCommandEx<T> SetCommandText(string cmd)
        {
            _command.CommandText = cmd;
            return this;
        }

        public SQLiteCommandEx<T> SetCommandType(CommandType value)
        {
            _command.CommandType = value;
            return this;
        }

        /// <summary>
        /// Returns the result in a typed List.  The values are serialized using the SetMap method, which must be set 
        /// to call the AsList method.
        /// </summary>
        public IList<T> AsList()
        {
            if (_mapper == null)
                throw new NullReferenceException("You must call SetMap to use AsList");

            Debug.WriteLine("Executing SQL: " + _commandText);
            var returnList = new List<T>();
            using (_command)
            {
                using (DbDataReader reader = _command.ExecuteReader())
                {
                    var myReader = new SQLiteDataReaderEx(reader);
                    while (reader.Read())
                    {
                        T data = _mapper.Invoke(myReader);
                        returnList.Add(data);
                    }
                }
            }

            return returnList;
        }

        public IList<T> AsList(ResultMapDelegate map)
        {
            _mapper = map;
            return AsList();
        }

        /// <summary>
        /// Returns the result as a typed IEnumerable
        /// </summary>
        public IEnumerable<T> AsEnumerable()
        {
            if (_mapper == null)
                throw new NullReferenceException("You must call SetMap to use AsList");

            Debug.WriteLine("Executing SQL: " + _commandText);
            using (_command)
            {
                using (DbDataReader reader = _command.ExecuteReader())
                {
                    var myReader = new SQLiteDataReaderEx(reader);
                    while (reader.Read())
                    {
                        T data = _mapper.Invoke(myReader);
                        yield return data;
                    }
                }
            }
        }

        /// <summary>
        /// Executes the command and returns all of the results
        /// </summary>
        public IEnumerable<T> AsEnumerable(ResultMapDelegate map)
        {
            _mapper = map;
            return AsEnumerable();
        }

        /// <summary>
        /// Executes the command returns the first result
        /// </summary>
        public T AsSingle()
        {
            if (_mapper == null)
                throw new NullReferenceException("You must call SetMap to use AsList");

            Debug.WriteLine("Executing SQL: " + _commandText);
            using (_command)
            {
                using (DbDataReader reader = _command.ExecuteReader())
                {
                    var myReader = new SQLiteDataReaderEx(reader);
                    if (reader.Read())
                    {
                        T data = _mapper.Invoke(myReader);
                        return data;
                    }
                }
            }
            return default(T);
        }

        /// <summary>
        /// Executes the command and returns the first (and only the first) result.   
        /// This version of AsSingle does not destroy the command object, so it can be called multiple times.
        /// Each time it is called the parameters are reset from the param list passed in.  The values in the list must be 
        /// added in the same order that the parameters were initialy added.  
        /// Use this version of AsScalar in high performance situations.
        /// </summary>
        public T AsSingle(ResultMapDelegate map)
        {
            _mapper = map;
            return AsSingle();
        }

        /// <summary>
        /// Executes the command and returns the first (and only the first) result.   
        /// This version of AsSingle does not destroy the command object, so it can be called multiple times.
        /// Each time it is called the parameters are reset from the param list passed in.  The values in the list must be 
        /// added in the same order that the parameters were initialy added.  
        /// Use this version of AsScalar in high performance situations.
        /// </summary>
        public T AsSingle(params object[] list)
        {
            if (_mapper == null)
                throw new NullReferenceException("You must call SetMap to use AsList");

            ResetParams(list);
            Debug.WriteLine("Executing SQL: " + _commandText);

            using (DbDataReader reader = _command.ExecuteReader())
            {
                var myReader = new SQLiteDataReaderEx(reader);
                if (reader.Read())
                {
                    T data = _mapper.Invoke(myReader);
                    return data;
                }
            }
            return default(T);
        }

        /// <summary>
        /// Returns the result in a DataReader
        /// </summary>
        public DbDataReader AsDataReader()
        {
            Debug.WriteLine("Executing SQL: " + _commandText);
            using (DbDataReader reader = _command.ExecuteReader())
            {
                return reader;
            }
        }

        /// <summary>
        /// Executes the query using ExecuteScaler.
        /// </summary>
        public T AsScalar()
        {
            Debug.WriteLine("Executing SQL: " + _commandText);
            using (_command)
            {
                return (T)_command.ExecuteScalar();
            }
        }

        /// <summary>
        /// Executes the query using ExecuteScaler.  
        /// This version of AsScalar does not destroy the command object, so it can be called multiple times.
        /// Each time it is called the parameters are reset from the param list passed in.  The values in the list must be 
        /// added in the same order that the parameters were initialy added.  
        /// Use this version of AsScalar in high performance situations.
        /// </summary>
        public T AsScalar(params object[] list)
        {
            ResetParams(list);
            return (T)_command.ExecuteScalar();
        }


        /// <summary>
        /// Executes the query as a NonQuery.  This is typically used for UPDATE, INSERT, and DELETE statements.
        /// </summary>
        public int AsNonQuery()
        {
            Debug.WriteLine("Executing SQL: " + _commandText);
            using (_command)
            {
                return _command.ExecuteNonQuery();
            }
        }

        /// <summary>
        /// Executes the query as a NonQuery. This is typically used for UPDATE, INSERT, and DELETE statements.
        /// This version of AsNonQuery does not destroy the command object, so it can be called multiple times.
        /// Each time it is called the parameters are reset from the param list passed in.  The values in the list must be 
        /// added in the same order that the parameters were initialy added.
        /// Use this version of AsScalar in high performance situations.
        /// </summary>
        /// <param name="list">New parameter values.</param>
        public int AsNonQuery(params object[] list)
        {
            ResetParams(list);
            return _command.ExecuteNonQuery();
        }


        /// <summary>
        /// ResetParams is to be used with AsNonQuery and AsScalar to reset the command parameter values.
        /// The values must be passed in the same order that they were created.
        /// </summary>
        private void ResetParams(params object[] list)
        {
            Debug.Assert(list.Length == _command.Parameters.Count);
            for (int i = 0; i < list.Length; i++)
            {
                _command.Parameters[i].Value = SetParamValue(list[i]);
            }
        }

        /// <summary>
        /// SetParamValue is used when setting parameter values 
        /// and you want to ensure that a null value is set to DBNull.
        /// </summary>
        protected object SetParamValue(object value)
        {
            return value ?? DBNull.Value;
        }

        protected object SetGuidParamValue(object value)
        {
            if (value == null)
                return DBNull.Value;
            return value.ToString();
        }

        public void Dispose()
        {
            _command.Dispose();
        }
    }
}
```

[Open the source file on the docs-update branch](https://github.com/ekatmoz88-alt/territory-descriptor-unified/blob/docs-update/as-built/sources/DbStationary.Data/SQLiteCommandEx.cs).
