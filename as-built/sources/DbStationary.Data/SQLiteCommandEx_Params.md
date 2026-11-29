# SQLiteCommandEx<T> — parameter helpers

**Source file:** `DbStationary.Data/SQLiteCommandEx_Params.cs`  
**Type:** `DbStationary.Data.SQLiteCommandEx<T>` (partial class)  
**Provider:** `System.Data.SQLite`

## Purpose

This partial class adds parameter-construction methods to `SQLiteCommandEx<T>`. The methods create `SQLiteParameter` instances, assign parameter names, database types and optional values, then add them to the underlying `_command.Parameters` collection.

Most methods return the current `SQLiteCommandEx<T>` instance, allowing parameter definitions to be chained.

## Source code

The following listing preserves the supplied implementation.

```csharp
using System;
using System.Data;
using System.Data.Common;
using System.Data.SQLite;

namespace DbStationary.Data
{
    public partial class SQLiteCommandEx<T>
    {
        public DbParameter CreateParam(string name, DbType dataType, object value)
        {
            var param = new SQLiteParameter(name, dataType);
            param.Value = SetParamValue(value);
            _command.Parameters.Add(param);
            return param;
        }

        public DbParameter CreateParam(string name, DbType dataType)
        {
            var param = new SQLiteParameter(name, dataType);
            _command.Parameters.Add(param);
            return param;
        }

        public SQLiteCommandEx<T> Add<TV>(string name, TV value)
        {
            var param = new SQLiteParameter(name, value);
            _command.Parameters.Add(param);
            return this;
        }

        public SQLiteCommandEx<T> Add(string name)
        {
            var param = new SQLiteParameter {ParameterName = name};
            _command.Parameters.Add(param);
            return this;
        }

        public SQLiteCommandEx<T> AddInt(string name)
        {
            CreateParam(name, DbType.Int32);
            return this;
        }

        public SQLiteCommandEx<T> AddInt(string name, int value)
        {
            CreateParam(name, DbType.Int32, value);
            return this;
        }

        public SQLiteCommandEx<T> AddInt(string name, int? value)
        {
            CreateParam(name, DbType.Int32, value);
            return this;
        }

        public SQLiteCommandEx<T> AddDecimal(string name)
        {
            CreateParam(name, DbType.Decimal);
            return this;
        }
        public SQLiteCommandEx<T> AddDecimal(string name, decimal value)
        {
            CreateParam(name, DbType.Decimal, value);
            return this;
        }

        public SQLiteCommandEx<T> AddDecimal(string name, decimal? value)
        {
            CreateParam(name, DbType.Decimal, value);
            return this;
        }

        public SQLiteCommandEx<T> AddDateTime(string name, DateTime value)
        {
            CreateParam(name, DbType.DateTime, value);
            return this;
        }

        public SQLiteCommandEx<T> AddDateTime(string name)
        {
            CreateParam(name, DbType.DateTime);
            return this;
        }
        public SQLiteCommandEx<T> AddDateTime(string name, DateTime? value)
        {
            CreateParam(name, DbType.DateTime, value);
            return this;
        }

        public SQLiteCommandEx<T> AddDateTime2(string name, DateTime value)
        {
            CreateParam(name, DbType.DateTime2, value);
            return this;
        }

        public SQLiteCommandEx<T> AddDateTime2(string name, DateTime? value)
        {
            CreateParam(name, DbType.DateTime2, value);
            return this;
        }

        public SQLiteCommandEx<T> AddDateTimeOffset(string name, DateTime value)
        {
            CreateParam(name, DbType.DateTimeOffset, value);
            return this;
        }

        public SQLiteCommandEx<T> AddDateTimeOffset(string name, DateTime? value)
        {
            CreateParam(name, DbType.DateTimeOffset, value);
            return this;
        }

        public SQLiteCommandEx<T> AddString(string name, int size)
        {
            var param = CreateParam(name, DbType.String);
            param.Size = size;
            return this;
        }

        public SQLiteCommandEx<T> AddString(string name, int size, string value)
        {
            var param = CreateParam(name, DbType.String, value);
            param.Size = size;
            return this;
        }

        public SQLiteCommandEx<T> AddString(string name, string value)
        {
            CreateParam(name, DbType.String, value);
            return this;
        }
        public SQLiteCommandEx<T> AddString(string name)
        {
            CreateParam(name, DbType.String);
            return this;
        }

        public SQLiteCommandEx<T> AddGuid(string name, Guid value)
        {
            CreateParam(name, DbType.Guid, value);
            return this;
        }
        public SQLiteCommandEx<T> AddGuid(string name)
        {
            CreateParam(name, DbType.Guid);
            return this;
        }

        public SQLiteCommandEx<T> AddGuidID(string name)
        {
            CreateParam(name, DbType.Guid, Guid.NewGuid());
            return this;
        }

        public SQLiteCommandEx<T> AddBoolean(string name)
        {
            CreateParam(name, DbType.Boolean);
            return this;
        }
        public SQLiteCommandEx<T> AddBoolean(string name, bool value)
        {
            CreateParam(name, DbType.Boolean, value);
            return this;
        }
    }
}
```

## Parameter creation behavior

### Generic parameter methods

| Method | Observed behavior |
| --- | --- |
| `CreateParam(name, dataType, value)` | Creates a typed `SQLiteParameter`, normalizes a null value through `SetParamValue`, adds it to the command and returns it as `DbParameter`. |
| `CreateParam(name, dataType)` | Creates a typed parameter without assigning a value, adds it and returns it. |
| `Add<TV>(name, value)` | Creates a `SQLiteParameter` from the name and supplied value, adds it and returns the command wrapper. |
| `Add(name)` | Adds a parameter with the specified name and no explicit type or value. |

### Typed helper methods

The partial class provides helpers for:

- **Integer:** `AddInt` with `DbType.Int32`, with overloads for `int`, `int?` and an unset value.
- **Decimal:** `AddDecimal` with `DbType.Decimal`, with overloads for `decimal`, `decimal?` and an unset value.
- **Date/time:** `AddDateTime`, `AddDateTime2` and `AddDateTimeOffset`.
- **String:** `AddString`, including overloads that set `Size`.
- **GUID:** `AddGuid` and `AddGuidID`; the latter supplies a newly generated `Guid`.
- **Boolean:** `AddBoolean` with `DbType.Boolean`.

The typed helper methods return `SQLiteCommandEx<T>` and can be chained.

## Relationship with SQLiteCommandEx<T>

This file is one part of the partial `SQLiteCommandEx<T>` class. It relies on members defined in the other partial declaration:

- `_command` — the underlying `DbCommand` whose parameter collection receives each parameter.
- `SetParamValue` — converts a C# null reference to `DBNull.Value`.

The main partial declaration creates the `SQLiteCommand`, assigns its connection, executes commands and maps query results. This file supplies the parameter-building API; it does not execute SQL statements itself.

## As-built boundaries

- Parameters are added directly to `_command.Parameters`.
- The typed helpers specify ADO.NET `DbType` values.
- Nullable overloads pass their values to `CreateParam`; null normalization is performed by `SetParamValue` in the main partial class.
- `AddGuidID` generates a new GUID when called.
- The supplied `Add<TV>` overload constructs `SQLiteParameter(name, value)` directly and does not call `SetParamValue`.
- No ORM or query-generation layer is implemented in this file.

[Open the original C# source file](https://github.com/ekatmoz88-alt/territory-descriptor-unified/blob/main/as-built/sources/DbStationary.Data/SQLiteCommandEx_Params.cs).

[Read the main SQLiteCommandEx<T> implementation](SQLiteCommandEx.md).
